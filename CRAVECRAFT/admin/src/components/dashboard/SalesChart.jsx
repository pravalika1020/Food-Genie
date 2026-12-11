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
  { name: "Mon", sales: 0 },
  { name: "Tue", sales: 0 },
  { name: "Wed", sales: 0 },
  { name: "Thu", sales: 0 },
  { name: "Fri", sales: 0 },
  { name: "Sat", sales: 0 },
  { name: "Sun", sales: 0 },
];

const formatCurrency = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

const SalesChart = ({ data = defaultData }) => {
  const chartData = Array.isArray(data) ? data : defaultData;

  return (
    <div className="cc-chart-card">
      <div className="cc-chart-header">
        <div>
          <h3>Sales</h3>
          <p>Sales performance over time</p>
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
              left: 10,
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
              tickLine={false}
              axisLine={false}
              tickFormatter={formatCurrency}
            />

            <Tooltip
              formatter={(value) => [
                formatCurrency(value),
                "Sales",
              ]}
            />

            <Line
              type="monotone"
              dataKey="sales"
              name="Sales"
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

export default SalesChart;