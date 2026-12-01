# Progress

## Funciona
- cToF, kmhToMs (src/units.js), con tests.

## Falta
- windChill
- índice de calor (bloqueado, falta especificación)

## Problemas conocidos / lo que no funcionó
- Probamos la fórmula de EE.UU. (°F y mph) convirtiendo unidades ida y vuelta: daba diferencias de 0.1 a 0.3 contra las tablas de referencia del cliente. Usar la de Environment Canada directamente en °C y km/h.
