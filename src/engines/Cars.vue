<script setup lang="ts">
// A train in small: its engine, and each car as full as it is.
import { goods } from '../rules/market'
import { carSize, type Car } from '../rules/trains'

defineProps<{ cars: Car[] }>()
const color = (cargo: Car['cargo']) =>
  cargo === 'Passengers' ? '#243f5a' : goods[cargo].color
const full = ({ cargo, load }: Car) =>
  (100 * (load?.amount ?? 0)) / carSize(cargo) + '%'
</script>

<template>
  <span class="cars" aria-hidden="true">
    <svg width="22" height="14" viewBox="0 0 22 14">
      <path d="M1 2h8v4h5V2h3v4h3v5H1z" fill="currentColor" />
      <circle v-for="x in [5, 11, 17]" :key="x" :cx="x" cy="11.5" r="2" fill="currentColor" />
    </svg>
    <i v-for="(car, n) in cars" :key="n" class="car"
      ><u :style="{ width: full(car), background: color(car.cargo) }"></u
      ><s :style="{ background: color(car.cargo) }"></s
    ></i>
  </span>
</template>

<style scoped>
.cars {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 2px;
}
svg {
  flex: none;
}
/* The color of the cargo runs along the floor of a car, loaded or not. */
.car {
  position: relative;
  flex: none;
  width: 11px;
  height: 12px;
  border: 1px solid #28382d;
  background: #fffaf0;
}
.car u {
  display: block;
  height: 100%;
}
.car s {
  position: absolute;
  inset: auto 0 0;
  height: 3px;
}
.on .car {
  border-color: #fff9e7;
}
</style>
