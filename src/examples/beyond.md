---
title: JSX without HTML
data: { tea: { name: Sencha, minutes: 2 } }
expect: |
  <p>Sencha</p><p>Ready in 2 min</p>
---
```native
import { StyleSheet, Text, View } from "react-native";

export default function Card({ tea }) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{tea.name}</Text>
      <Text>Ready in {tea.minutes} min</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 12 },
  name: { fontSize: 20, fontWeight: "700" },
});
```
```ink
import { Box, Text } from "ink";

export default function Card({ tea }) {
  return (
    <Box borderStyle="round" flexDirection="column">
      <Text bold color="green">{tea.name}</Text>
      <Text>Ready in {tea.minutes} min</Text>
    </Box>
  );
}
```
```motion
import { Circle, makeScene2D, Txt } from "@motion-canvas/2d";
import { all, createRef } from "@motion-canvas/core";

export default makeScene2D(function* (view) {
  const cup = createRef<Circle>();

  view.add(
    <Circle ref={cup} size={0} fill="seagreen">
      <Txt fill="white">Sencha</Txt>
    </Circle>
  );

  yield* cup().size(300, 0.6);
  yield* all(
    cup().position.x(200, 1),
    cup().fill("gold", 1),
  );
});
```
```three static
import { Canvas } from "@react-three/fiber";

export default function Tin() {
  return (
    <Canvas>
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 4, 3]} />
      <mesh rotation={[0.3, 0.4, 0]}>
        <cylinderGeometry args={[1, 1, 2.2, 48]} />
        <meshStandardMaterial color="seagreen" />
      </mesh>
    </Canvas>
  );
}
```
