<script setup lang="ts">
import SiteIcon from '../SiteIcon.vue'
import { radioCarriers as carriers } from './data'
import { level } from './quality'

defineProps<{ selected: string }>()

const carrierHeaders = ['Type', 'Band', 'ARFCN', 'PCI', 'BW', 'RSRP', 'RSRQ', 'SINR', '']
const carrierRows = carriers.map((item) => [
  item.type,
  item.values[0],
  item.values[1],
  item.values[2],
  item.values[5].replace(' MHz', ''),
  ...item.rf.slice(0, 3),
])
</script>

<template>
  <table class="rs-ca-table" aria-label="载波聚合">
    <thead>
      <tr>
        <th v-for="(label, index) in carrierHeaders" :key="index" scope="col">{{ label }}</th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="(row, index) in carrierRows"
        :key="index"
        :data-current="carriers[index]?.label === selected"
      >
        <td
          v-for="(value, column) in row"
          :key="column"
          :data-quality="column >= 5 ? level(carrierHeaders[column]!, Number(value)) : null"
        >
          {{ value }}
        </td>
        <td><SiteIcon v-if="carriers[index]?.label === selected" name="check" :size="11" /></td>
      </tr>
    </tbody>
  </table>
</template>
