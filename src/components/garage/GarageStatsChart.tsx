import { BarChart, Bar, XAxis, ResponsiveContainer, YAxis, LabelList } from "recharts";
import { themeColors } from "@/src/components/textContent/GarageSectionTexts";
import { useState, useEffect } from "react";

interface Stat {
  name: string;
  value: number;
  max: number;
  unit: string;
}

export default function MyStatsChart({ stats, motoId }: { stats: Stat[]; motoId: string }) {
  if (!stats || stats.length === 0) {
    return <p className="text-sm text-white/90">No stats available</p>;
  }

  const [fontSizes, setFontSizes] = useState({
    labels: "4vw",
    stats: "3.5vw",
    left: 20,
  });

  useEffect(() => {
    const updateFontSizes = () => {
      if (window.matchMedia("(min-width: 1536px)").matches) {
        setFontSizes({ labels: "1.2vw", stats: "1vw", left: 85 }); /* 2xl */
      } else if (window.matchMedia("(min-width: 1280px)").matches) {
        setFontSizes({ labels: "1.3vw", stats: "1vw", left: 70 }); /* xl */
      } else if (window.matchMedia("(min-width: 1024px)").matches) {
        setFontSizes({ labels: "1.5vw", stats: "1.3vw", left: 70 }); /* lg */
      } else if (window.matchMedia("(min-width: 768px)").matches) {
        setFontSizes({ labels: "2vw", stats: "1.7vw", left: 50 }); /* md */
      } else {
        setFontSizes({ labels: "4vw", stats: "3.5vw", left: 35 });
      }
    };

    updateFontSizes();
    window.addEventListener("resize", updateFontSizes);

    return () => window.removeEventListener("resize", updateFontSizes);
  }, []);

  const normalizedData = stats.map(
    (stat: { name: string; value: number; max: number; unit: string }) => ({
      name: stat.name.replace(" ", " "),
      value: (stat.value / stat.max) * 100,
      max: 100,
      displayValue: `${stat.value} ${stat.unit}`,
    })
  );

  const color = themeColors[motoId as keyof typeof themeColors] || themeColors.m01;

  return (
    <section
      className="w-full rounded-2xl bg-black/80 shadow-xl text-white backdrop-blur-sm flex flex-col justify-center px-3 pb-3 pt-3 md:pt-0"
      role="region"
    >
      {/* Mobile */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 md:hidden">
        {stats.map(stat => (
          <div
            key={stat.name}
            className="bg-white/6 backdrop-blur-sm rounded-lg px-3 py-2 text-white"
          >
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[2.8vw] font-medium text-white/90">{stat.name}</p>

              <div className="flex items-baseline gap-1">
                <span className="text-[4.5vw] font-semibold">{stat.value}</span>
                <span className="text-[2.8vw] text-white/90">{stat.unit}</span>
              </div>
            </div>

            <div className="w-full h-[3px] bg-white/15 rounded-full mt-1 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#39a6ff]"
                style={{
                  width: `${Math.min(Math.max((stat.value / stat.max) * 100, 0), 100)}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Tablet e desktop */}
      <div className="hidden md:block">
        <div>
          <h1 className="text-center text-lg lg:text-xl xl:text-2xl font-semibold py-1">Stats</h1>

          <div className="bg-white/6 p-2 rounded-lg w-full">
            <div className="h-[20vh] md:h-[22vh] lg:h-[25vh]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={normalizedData} margin={{ left: fontSizes.left }} layout="vertical">
                  <XAxis type="number" domain={[0, 100]} hide={true} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tick={{
                      fill: "white",
                      fontSize: fontSizes.labels,
                    }}
                  />
                  <Bar dataKey="value" fill={`rgba(${color},0.9)`} radius={[8, 8, 8, 8]}>
                    <LabelList
                      dataKey="displayValue"
                      position="insideRight"
                      style={{
                        fill: "white",
                        fontSize: fontSizes.stats,
                        fontWeight: 600,
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
