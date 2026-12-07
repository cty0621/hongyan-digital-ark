import * as echarts from 'echarts/core'
import { BarChart, PieChart, MapChart, ScatterChart, EffectScatterChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, GeoComponent, VisualMapComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([BarChart, PieChart, MapChart, ScatterChart, EffectScatterChart,
  GridComponent, TooltipComponent, LegendComponent, GeoComponent, VisualMapComponent, CanvasRenderer])

export default echarts
