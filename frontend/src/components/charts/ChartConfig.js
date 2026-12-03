import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const BASE_TOOLTIP = {
  backgroundColor: '#142B45',
  titleColor: '#FFFFFF',
  bodyColor: '#E2E8F0',
  padding: 12,
  cornerRadius: 10,
  displayColors: true,
  boxPadding: 5,
};
