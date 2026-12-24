// BitPulse original research. Run with Node 20 or newer. Output is CSV.
const hour = 3600000,
  start = Date.UTC(2025, 0, 1),
  end = Date.UTC(2026, 0, 1);
const median = (a) => {
  a = a.slice().sort((x, y) => x - y);
  return (a[Math.floor(a.length / 2)] + a[Math.floor((a.length - 1) / 2)]) / 2;
};
console.log(
  "pair,quarter,days,hours,median_quote_millions,median_range_percent,both_half_percent,both_one_percent,both_two_percent",
);
for (const symbol of ["BTCUSDT", "ETHUSDT"]) {
  const rows = [];
  for (let t = start; t < end; t += 1000 * hour) {
    const limit = Math.min(1000, (end - t) / hour);
    const r = await fetch(
      "https://data-api.binance.vision/api/v3/klines?" +
        new URLSearchParams({ symbol, interval: "1h", startTime: t, limit }),
    );
    if (!r.ok) throw Error(r.status + " " + (await r.text()));
    const batch = await r.json();
    if (batch.length !== limit) throw Error("Missing rows");
    for (const row of batch) {
      const [time, o, h, l, c, , close, v] = row.map(Number),
        d = new Date(time);
      if (
        time !== start + rows.length * hour ||
        close !== time + hour - 1 ||
        !(h >= Math.max(o, c) && Math.min(o, c) >= l && l > 0 && v > 0)
      )
        throw Error("Invalid candle");
      rows.push({
        q: 1 + Math.floor(d.getUTCMonth() / 3),
        weekend: [0, 6].includes(d.getUTCDay()),
        volume: v / 1e6,
        range: (100 * (h - l)) / o,
        both:
          (Math.min(
            Math.round(h * 100) - Math.round(o * 100),
            Math.round(o * 100) - Math.round(l * 100),
          ) *
            100) /
          Math.round(o * 100),
      });
    }
  }
  for (const q of [0, 1, 2, 3, 4])
    for (const days of ["all", "weekday", "weekend"]) {
      const a = rows.filter(
        (r) =>
          (!q || q === r.q) &&
          (days === "all" || r.weekend === (days === "weekend")),
      );
      console.log(
        [
          symbol,
          q || "year",
          days,
          a.length,
          ...["volume", "range"].map((k) =>
            median(a.map((r) => r[k])).toFixed(5),
          ),
          ...[0.5, 1, 2].map((x) => a.filter((r) => r.both >= x).length),
        ].join(","),
      );
    }
}
