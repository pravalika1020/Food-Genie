import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const defaultData = [
  { name: "Mon", orders: 0 },
  { name: "Tue", orders: 0 },
  { name: "Wed", orders: 0 },
  { name: "Thu", orders: 0 },
  { name: "Fri", orders: 0 },
  { name: "Sat", orders: 0 },
  { name: "Sun", orders: 0 },
];

const OrdersChart = ({ data = defaultData }) => {
  const chartData = Array.isArray(data) ? data : defaultData;

  return (
    <div className="cc-chart-card">
      <div className="cc-chart-header">
        <div>
          <h3>Orders</h3>
          <p>Order activity over time</p>
        </div>
      </div>

      <div
        className="cc-chart-container"
        style={{
          width: "100%",
          height: 300,
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{
              top: 10,
              right: 20,
              left: 0,
              bottom: 10,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="orders"
              name="Orders"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default OrdersChart;