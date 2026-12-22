/* Who controls the market: data for /market/.

   HOW TO ADD A "LATEST MOVES" ENTRY (about ten minutes):
   1. Copy one entry in "moves" below and paste it at the TOP of the list.
   2. Fill it in:
        id      a short unique name, e.g. "2027-01-15-ohio-ruling" (becomes the link #move-2027-01-15-ohio-ruling)
        date    YYYY-MM-DD (or YYYY-MM if only the month is known); the list is sorted by this, newest first
        label   the date as readers see it, e.g. "Jan. 15, 2027"
        tag     Companies, Government or Voters
        text    one plain sentence, no adjectives
        lead    optional: how the header line should read when this is the newest entry ("On Jan. 15, ...")
        source  a filing, court record, official notice or named news outlet
        url     link to that source, or "" if none
        see     where the page covers it: ch1 to ch8, or a full-record id (lookup, states, brands, money, groups, rules, equity, method)
   3. Change "updated" to today's date.
   4. Readers without JavaScript see the copy of the list typed into index.html (the <ol id="moves">).
      Paste the new entry there too when you can; readers with JavaScript always get this file's list.
   If the entry changes a number elsewhere on the page, update that number the same day.

   Everything after "moves" is the research data (ThndrStrm Labs MSO dataset, as of 2026-10-06; hand-edited
   Dec. 19, 2026 for Florida store counts, OMMU Dec. 18, and AFAA receipts after June, FEC through Nov. 23).
   The tables in index.html were typeset from it; the page does not read it at runtime. */
window.MARKET = {
  "updated": "2026-12-19",
  "updatedLabel": "Dec. 19, 2026",
  "moves": [
  {
    "id": "2026-12-18-dea-judge",
    "date": "2026-12-18",
    "label": "Dec. 18, 2026",
    "tag": "Government",
    "text": "A DEA judge recommended keeping adult-use cannabis in Schedule I.",
    "lead": "On Dec. 18, a DEA judge recommended keeping adult-use cannabis in Schedule I.",
    "source": "Marijuana Moment, Dec. 18, 2026",
    "url": "",
    "see": "ch6"
  },
  {
    "id": "2026-12-18-irs-280e",
    "date": "2026-12-18",
    "label": "Dec. 18, 2026",
    "tag": "Government",
    "text": "The IRS lifted the 280E tax rule for medical cannabis sellers for 2026.",
    "source": "IRS Notice 2027-6, Dec. 18, 2026",
    "url": "",
    "see": "ch6"
  },
  {
    "id": "2026-12-11-hemp-thc",
    "date": "2026-12-11",
    "label": "Dec. 11, 2026",
    "tag": "Government",
    "text": "New federal THC limits on hemp took effect. Green Thumb, Verano and Jushi had lobbied on hemp-derived THC.",
    "source": "P.L. 119-37, sec. 781; Lobbying Disclosure Act filings, 2024–2025",
    "url": "",
    "see": "rules"
  },
  {
    "id": "2026-12-10-fincen",
    "date": "2026-12-10",
    "label": "Dec. 10, 2026",
    "tag": "Government",
    "text": "FinCEN opened banking guidance to DEA-registered medical cannabis businesses.",
    "source": "FinCEN FIN-2026-G001, Dec. 10, 2026",
    "url": "",
    "see": "ch6"
  },
  {
    "id": "2026-11-23-afaa-fec",
    "date": "2026-11-23",
    "label": "Nov. 23, 2026",
    "tag": "Companies",
    "text": "New filings show America First Agriculture Action has raised $13.75 million.",
    "source": "Federal Election Commission, committee C00906701",
    "url": "https://www.fec.gov/data/committee/C00906701/",
    "see": "ch5"
  },
  {
    "id": "2026-11-13-house-results",
    "date": "2026-11-13",
    "label": "Nov. 13, 2026",
    "tag": "Voters",
    "text": "Marijuana Moment reported that 13 of the 14 House candidates that super PAC backed lost.",
    "source": "Marijuana Moment, Nov. 13, 2026",
    "url": "",
    "see": "ch5"
  },
  {
    "id": "2026-11-03-mass-q8",
    "date": "2026-11-03",
    "label": "Nov. 3, 2026",
    "tag": "Voters",
    "text": "Massachusetts voters rejected Question 8, 76% to 24%.",
    "source": "Unofficial AP results",
    "url": "",
    "see": "ch7"
  },
  {
    "id": "2026-10-dea-registrations",
    "date": "2026-10",
    "label": "Oct. 2026",
    "tag": "Government",
    "text": "The DEA has registered more than 900 medical dispensaries in seven states.",
    "source": "DEA, Oct. 2026",
    "url": "",
    "see": "ch6"
  },
  {
    "id": "2026-10-vireo-florida",
    "date": "2026-10",
    "label": "Since Oct. 2026",
    "tag": "Companies",
    "text": "Vireo Growth bought FLUENT and Planet 13's Florida stores, making it the second-largest chain in the state.",
    "source": "Florida Office of Medical Marijuana Use weekly update, Dec. 18, 2026",
    "url": "https://knowthefactsmmj.com/about/weekly-updates/",
    "see": "states"
  }
  ],
  "states": {"FL":{"name":"Florida","headline":"77%","colA":"Operator · owner","colB":"Share of stores","total":802,"lede":"9 multi-state companies hold 615 of Florida's 802 medical dispensing locations.","context":"Florida requires every licensee to grow, make and sell its own products, so each company's store count is also its shelf. Since October, Vireo Growth bought FLUENT and Planet 13's Florida stores, making it the second-largest chain in the state. Trulieve alone dispensed about 27% of all medical THC sold in Florida the week of Dec. 11–17, 2026.","source":"Florida Office of Medical Marijuana Use weekly update, Dec. 18, 2026","url":"https://knowthefactsmmj.com/about/weekly-updates/","rows":[["Trulieve","Trulieve",172],["Eaze","Vireo Growth (incl. former Green Dragon, FLUENT, Planet 13)",108],["MÜV","Verano",90],["Curaleaf","Curaleaf",86],["AYR","AYR / Arboretum",65],["Sunnyside","Cresco Labs",31],["RISE","Green Thumb",28],["GrowHealthy","iAnthus",26],["Insa","Insa",9],["All others","Smaller operators",187,1]]},"PA":{"name":"Pennsylvania","headline":"71%","colA":"Banner · owner","colB":"Share of stores","total":200,"lede":"12 multi-state companies run 141 of Pennsylvania's 200 medical dispensaries.","context":"Pennsylvania caps medical permits per company. Five companies (Green Thumb, Trulieve, Curaleaf, Jushi and Verano) run nearly half of all locations.","source":"Pennsylvania Department of Health dispensary list, Sept. 16, 2026","url":"https://www.pa.gov/agencies/health/programs/medical-marijuana","rows":[["RISE","Green Thumb",21],["Trulieve","Trulieve",20],["Curaleaf","Curaleaf",18],["Beyond Hello","Jushi",18],["Zen Leaf","Verano",17],["Sunnyside","Cresco Labs",16],["Verilife","PharmaCann",9],["Liberty","Holistic Industries",7],["Other MSOs","AYR, Ascend, Cannabist, Insa",15],["All others","Smaller operators",59,1]]},"IL":{"name":"Illinois","headline":"69%","colA":"Measure","colB":"MSO share","total":null,"lede":"MSOs took 69% of Illinois cannabis revenue while selling 42% of the units.","context":"Incumbents held 20 of the 21 large cultivation licenses. Fewer, pricier units for more of the money is what limited competition looks like at the register.","source":"Parabola Center analysis of Headset sales data, Q4 2025","url":"","rows":[["Share of revenue","Multi-state operators",69,0,"69%"],["Share of units sold","Multi-state operators",42,0,"42%"],["Large cultivation licenses","Held by incumbents",95,0,"20 of 21"]]}},
  "brands": [["RYTHM","Green Thumb*",1123],["incredibles","Green Thumb*",1092],["Select","Curaleaf",1003],["Dogwalkers","Green Thumb*",930],["Good Green","Green Thumb*",905],["Grassroots","Curaleaf",889],["Find.","Curaleaf",765],["Savvy","Verano",683],["High Supply","Cresco Labs",656],["Cresco","Cresco Labs",636]],
  "families": [{"owner":"Green Thumb","stores":"RISE","brands":["RYTHM","incredibles","Dogwalkers","Good Green","Beboe","&Shine","Doctor Solomon's"]},{"owner":"Curaleaf","stores":"Curaleaf","brands":["Select","Grassroots","JAMS","Find.","Anthem","Reef","Dark Heart"]},{"owner":"Cresco Labs","stores":"Sunnyside","brands":["High Supply","Cresco","Good News","Wonder Wellness Co.","Mindy's","Remedi","Loud*r"]},{"owner":"Verano","stores":"Zen Leaf, MÜV","brands":["Savvy","Essence","Verano","Avexia","Encore","BITS","HYPHEN","Swift Lifts"]},{"owner":"Trulieve","stores":"Trulieve","brands":["Modern Flower","Roll One","Muse","Avenue","Cultivar Collection","Momenta","Sweet Talk","Co2lors"]}],
  "afaa": [{"name":"Curaleaf","amt":2500000},{"name":"Trulieve","amt":2500000},{"name":"Verano","amt":2500000},{"name":"Green Thumb","amt":2500000},{"name":"AYR Wellness","amt":1000000},{"name":"Ascend Wellness","amt":500000},{"name":"Gifts after June 2026, donors not yet itemized here","amt":750000}],
  "arr": [{"name":"Verano","amt":1587500},{"name":"Cresco Labs","amt":1550000},{"name":"Green Thumb","amt":1550000},{"name":"Curaleaf","amt":1357215},{"name":"Trulieve","amt":800000},{"name":"Chicago Atlantic (cannabis lender, not on roster)","amt":250000}],
  "giving": [{"co":"Trulieve","fedCo":4400000,"fedEx":36841.020000000004,"s527":67500,"state":212448332.62000003,"total":216952673.64000005,"big":"$207.05M to Smart & Safe Florida"},{"co":"Verano","fedCo":4100000,"fedEx":70653.72,"s527":45000,"state":4297670,"total":8513323.72,"big":"$3.51M to Smart & Safe Florida"},{"co":"Curaleaf","fedCo":3859715,"fedEx":95150,"s527":220000,"state":3808692,"total":7983557,"big":"$3M to Smart & Safe Florida"},{"co":"Green Thumb","fedCo":4052700,"fedEx":48950,"s527":0,"state":825999.5,"total":4927649.5,"big":"$2.50M to America First Agriculture Action"},{"co":"Cresco Labs","fedCo":1563500,"fedEx":158809.02,"s527":120450,"state":1101266.14,"total":2944025.16,"big":"$1.55M to American Rights and Reform PAC"},{"co":"AYR Wellness","fedCo":1000000,"fedEx":600,"s527":0,"state":544397.5,"total":1544997.5,"big":"$1M to America First Agriculture Action"},{"co":"Ascend Wellness","fedCo":500000,"fedEx":7800,"s527":0,"state":341100,"total":848900,"big":"$500K to America First Agriculture Action"},{"co":"Planet 13","fedCo":0,"fedEx":39500,"s527":0,"state":209000,"total":248500,"big":"$60K to Republican Party of Florida"},{"co":"Vireo Growth","fedCo":0,"fedEx":1000,"s527":30000,"state":131000,"total":162000,"big":"$125K to Committee to Protect Cannabis Regulation"},{"co":"Jushi","fedCo":0,"fedEx":16000,"s527":15000,"state":81000,"total":112000,"big":"$50K to Florida Consumers First"},{"co":"Cannabist (Columbia Care)","fedCo":2500,"fedEx":29781.660000000003,"s527":13300,"state":15640,"total":61221.66,"big":"$6K to Friends of Jeremy Cooney"},{"co":"TerrAscend","fedCo":0,"fedEx":6300,"s527":0,"state":42500,"total":48800,"big":"$25K to NJ Democratic State Committee"},{"co":"MedMen","fedCo":16500,"fedEx":8100,"s527":0,"state":0,"total":24600,"big":"$10K to The Cannabis Fund"},{"co":"Acreage","fedCo":0,"fedEx":2800,"s527":450,"state":21000,"total":24250,"big":"$20K to NJ CAN 2020"},{"co":"iAnthus","fedCo":0,"fedEx":3000,"s527":0,"state":12300,"total":15300,"big":"$5K to Building A Majority PC"},{"co":"Schwazze","fedCo":0,"fedEx":3100,"s527":0,"state":0,"total":3100,"big":"$3K to Booker Victory Fund"}],
  "cols": [{"k":"CTF","name":"Cannabis Trade Federation","when":"2018–21"},{"k":"NCR","name":"National Cannabis Roundtable","when":"2019–25"},{"k":"USCC","name":"U.S. Cannabis Council","when":"2021–25"},{"k":"USCR","name":"US Cannabis Roundtable","when":"2025–"},{"k":"CCSR","name":"Scheduling Reform Coalition","when":"2023–"},{"k":"ARR","name":"Am. Rights & Reform PAC","when":"super PAC"},{"k":"AFAA","name":"America First Ag. Action","when":"super PAC"},{"k":"INAUG","name":"Trump Vance Inaugural","when":"2024–25"},{"k":"527","name":"Governor & AG 527s","when":"2017–26"}],
  "matrix": [{"co":"Curaleaf","cells":["Chair","","Vice chair","Member","Member","$1.36M","$2.50M","","$220K"],"n":7},{"co":"Verano","cells":["","Member","Board","Board","Member","$1.59M","$2.50M","","$45K"],"n":7},{"co":"Trulieve","cells":["","Vice chair","","Vice chair","","$800K","$2.50M","$750K","$68K"],"n":6},{"co":"Cresco Labs","cells":["","Chair","Vice chair","Chair","Member","$1.55M","","","$120K"],"n":6},{"co":"Green Thumb","cells":["Founder","","","Member","Member","$1.55M","$2.50M","",""],"n":5},{"co":"Cannabist (Columbia Care)","cells":["Chair","","Founder","","Member","","","","$13K"],"n":4},{"co":"Acreage","cells":["","Founder","Founder","","Member","","","","$450"],"n":4},{"co":"Ascend Wellness","cells":["","Member","Member","","","","$500K","",""],"n":3},{"co":"Vireo Growth","cells":["Board","","Founder","","","","","","$30K"],"n":3},{"co":"AYR Wellness","cells":["","","Board","","","","$1M","",""],"n":2},{"co":"Jushi","cells":["","","Founder","","","","","","$15K"],"n":2},{"co":"iAnthus","cells":["Board","","Founder","","","","","",""],"n":2},{"co":"Schwazze","cells":["","Member","Chair","","","","","",""],"n":2},{"co":"MedMen","cells":["","","Founder","","","","","",""],"n":1}]
};
