# BitPulse market research

This repository accompanies two studies in the [BitPulse journal](https://bitpulse.site/). The sample covers all 8,760 UTC hours of 2025 for each of two Binance spot pairs, BTCUSDT and ETHUSDT.

## What we measured

[Bitcoin weekend volume](https://bitpulse.site/article/bitcoin-weekend-volume) compares median hourly quote volume on Saturdays and Sundays with weekdays. For Bitcoin the median was 35.44 million USDT on weekends and 72.48 million on weekdays. The same pattern appeared in all four quarters. A median hour does not measure total weekly turnover.

[When a crypto signal wins and loses in the same candle](https://bitpulse.site/article/crypto-signal-candle-ambiguity) counts hours that reached levels both above and below the open. At 0.5% on each side, 659 Ether hours and 202 Bitcoin hours qualify. Hourly bars do not resolve which price was touched first. These counts cannot establish a trading win rate.

## Reproduce the results

Use Node.js 20 or later with access to the [Binance public market data API](https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#klinecandlestick-data). No API keys, dependencies or exchange accounts are required.

    node markets.mjs > reproduced.csv

Compare the result with [markets.csv](markets.csv). The script checks each hourly timestamp and candle bounds. It stops if a request fails. Discard partial output after an error.

## Reading the CSV

Each pair has 15 rows. Select either the year or a quarter and one day group. The groups overlap, so do not sum all rows together.

* hours counts the observations in that group.
* median_quote_millions measures the median hourly quote volume in millions of USDT.
* median_range_percent measures the median of 100 times the difference between high and low divided by the open.
* both_half_percent, both_one_percent and both_two_percent count hours that touched both sides at 0.5%, 1% and 2% respectively. These counts are nested. Price comparisons use integer cents.

The results describe one venue and calendar year. They do not model execution, fees, funding or futures prices. Please cite the relevant article and repository revision when referring to these findings.
