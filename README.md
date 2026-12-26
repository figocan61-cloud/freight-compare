# Freight Compare

Compare full-truckload bids in a browser. Each lane has its own demand, delivery deadline and carrier capacities. The tool shows which offers cover the volume, what the allocation costs and how much one extra transit day could save.

**Version 0.2 · German interface · English documentation · Offline use**

## Try a lane

1. Download the project ZIP, extract it and open `index.html` in a recent browser. No server, account or API key is needed.
2. Select **Bursa → Köln**. The sample needs 480 loads within six days. Carrier A covers 300 loads at €2,450. Carrier B covers the other 180 at €2,517.50.
3. Change **Max. Laufzeit in Tagen** to **7**. Carrier C can then cover all 480 loads at €2,220.20. The additional day reduces annual freight costs by €122,454 in this fictional example.
4. Choose **Strecke zurücksetzen** to restore the initial values for that lane.

| Synthetic example | Current annual cost | Allocated cost | Savings |
| --- | ---: | ---: | ---: |
| Bursa → Köln | €1,272,000 | €1,188,150 | €83,850 |
| İstanbul → Ankara | €446,400 | €397,488 | €48,912 |
| Rotterdam → Duisburg | €183,600 | €169,982 | €13,618 |
| **Total** | **€1,902,000** | **€1,755,620** | **€146,380** |

## Bring your own offers

Choose **Excel-Vorlage (CSV)** to download the template. Replace the sample rows and keep the header in row 1. Save a UTF-8 CSV with semicolons or an XLSX workbook with fixed values on the first worksheet. Choose **XLSX oder CSV öffnen** to import. Use one row per carrier and lane.

| Column | Meaning |
| --- | --- |
| Strecke | Unique lane name, including equipment type if needed |
| Fahrten | Required whole loads per year |
| MaxTage | Maximum transit time in whole days |
| IstEUR | Current all-in net price in euros per load |
| Anbieter | Carrier identifier, unique within the lane |
| GrundEUR | Base rate per load, net euros |
| DieselProzent | Fuel surcharge on the base rate. Enter 10 as a plain number for 10% |
| MautEUR | Toll per load, net euros |
| Tage | Transit time in whole days |
| Kapazitaet | Annual capacity on this lane in whole loads |

Repeat the same demand, deadline and current price for every bid on a lane. Use zero for a waived surcharge or toll. Excel percentage formatting can turn 10% into 0.1, so use plain numbers. The importer accepts up to 1,000 lanes, 20 carriers per lane, 11,999 offer rows and 8 MB per file. XLSX needs a browser supporting raw DEFLATE decompression. Use CSV if the workbook contains unsupported features.

**Eingaben sichern** exports reusable inputs. **Vergabe aller Strecken** exports a summary for every lane regardless of the current filter. **Streckenbericht** exports the selected lane and its offers. Reloading clears edits. Keep business data out of public issues, commits and examples.

## How to interpret the result

- Per-load cost equals base rate plus the fuel surcharge rounded to cents plus tolls. Among offers meeting the deadline, the cheapest receives volume up to its capacity. Ties favor faster service, then input order.
- A lane with uncovered demand shows a gap. Both portfolio savings and the one-day scenario exclude incomplete lanes. Negative savings represent higher costs.
- The one-day scenario relaxes each lane's deadline separately. Confirm any service change with your customer before using the scenario.
- From ten lanes onward, the price check compares bid-to-current-price ratios with the median of lane medians. It flags absolute differences above the larger of 0.20 and 3.5 times the scaled median absolute deviation (scale factor 1.4826). Review flagged bids for unit or scope differences. Flags do not remove bids.

The calculation assumes constant rates, independent lane capacities and divisible demand in whole loads. Check shared fleet limits, minimum awards, seasonal peaks, customs, currencies and service requirements separately. The app runs locally and uses deterministic calculations. It makes no freight bookings.

## Tests and feedback

Run `python3 tests/check.py` from the project directory with Python 3.10+ and Node.js 22+ on your PATH. No additional packages are needed. The test builds synthetic CSV and zipped worksheet data for 500 lanes and 1,500 offers in a temporary directory. It exercises the embedded application with a simulated page, including coverage gaps, price checks, exports and input validation. For a browser check, repeat the example above and export and reload the input CSV.

For a bug report, include the browser version, a minimal fictional example, the expected result and the actual result. For a calculation change, include a regression test and explain the business assumption.

## License status

The original project code and documentation are available for inspection. No open-source license has been selected for them. The third-party code below retains its own terms.

### Third-party code

The embedded [sax-js](https://github.com/isaacs/sax-js) parser (1.6.1) uses the Blue Oak Model License 1.0.0. Its license text is included in `index.html`.
