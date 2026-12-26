<?php
/** Render Twig and Blade examples. Reads a JSON list of jobs on stdin, writes a JSON list of results. */

use Illuminate\Config\Repository;
use Illuminate\Container\Container;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\View\Factory as FactoryContract;
use Illuminate\Events\Dispatcher;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Support\Facades\Facade;
use Illuminate\View\Compilers\BladeCompiler;
use Illuminate\View\Component;
use Illuminate\View\Engines\CompilerEngine;
use Illuminate\View\Engines\EngineResolver;
use Illuminate\View\Factory;
use Illuminate\View\FileViewFinder;

ini_set('display_errors', 'stderr');
if (!is_file(__DIR__ . '/vendor/autoload.php')) {
    fwrite(STDERR, "Twig and Blade are not installed\n");
    exit(1);
}
require __DIR__ . '/vendor/autoload.php';

/** The parts of a Laravel application that Blade components ask for. */
class App extends Container
{
    public function getNamespace(): string
    {
        return 'App\\';
    }

    public function terminating($callback): static
    {
        return $this;
    }
}

function renderTwig(array $files, string $main, object $data): string
{
    $twig = new Twig\Environment(new Twig\Loader\ArrayLoader($files), ['strict_variables' => true]);
    return $twig->render($main, json_decode(json_encode($data), true));
}

/** Laravel hands templates objects and collections, not plain arrays. */
function likeLaravel(mixed $value): mixed
{
    if (is_array($value)) return collect($value)->map(likeLaravel(...));
    if (is_object($value)) foreach ($value as $key => $item) $value->$key = likeLaravel($item);
    return $value;
}

function renderBlade(array $files, string $main, object $data): string
{
    $fs = new Filesystem();
    $dir = sys_get_temp_dir() . '/blade-' . bin2hex(random_bytes(6));
    $fs->makeDirectory("$dir/cache", recursive: true);
    try {
        foreach ($files as $name => $code) {
            $fs->ensureDirectoryExists(dirname("$dir/views/$name"));
            $fs->put("$dir/views/$name", $code);
        }
        $app = new App();
        Container::setInstance($app);
        Facade::clearResolvedInstances();
        Facade::setFacadeApplication($app);
        // Components remember the views of the previous example otherwise.
        Component::flushCache();
        Component::forgetFactory();

        $blade = new BladeCompiler($fs, "$dir/cache");
        $engines = new EngineResolver();
        $engines->register('blade', fn () => new CompilerEngine($blade, $fs));
        $views = new Factory($engines, new FileViewFinder($fs, ["$dir/views"]), new Dispatcher($app));
        $views->setContainer($app);

        $app->instance('view', $views);
        $app->instance(FactoryContract::class, $views);
        $app->instance('blade.compiler', $blade);
        $app->instance(BladeCompiler::class, $blade);
        $app->instance(Application::class, $app);
        $app->instance('config', new Repository(['view.compiled' => "$dir/cache"]));

        return $views->make(basename($main, '.blade.php'), (array) likeLaravel($data))->render();
    } finally {
        $fs->deleteDirectory($dir);
    }
}

$results = [];
foreach (json_decode(stream_get_contents(STDIN)) as $job) {
    $render = $job->tool === 'twig' ? renderTwig(...) : renderBlade(...);
    try {
        // An example without data arrives as {}.
        $results[] = ['html' => $render((array) $job->files, $job->main, (object) $job->data)];
    } catch (Throwable $error) { // report every failure, keep going
        $results[] = ['error' => $error::class . ': ' . $error->getMessage()];
    }
}
echo json_encode($results, JSON_THROW_ON_ERROR);
