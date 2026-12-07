import * as echarts from 'echarts/core'
import { BarChart, PieChart, MapChart, ScatterChart, EffectScatterChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, GeoComponent, VisualMapComponent, TitleComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([BarChart, PieChart, MapChart, ScatterChart, EffectScatterChart,
  GridComponent, TooltipComponent, LegendComponent, GeoComponent, VisualMapComponent, TitleComponent, CanvasRenderer])

export default echarts
