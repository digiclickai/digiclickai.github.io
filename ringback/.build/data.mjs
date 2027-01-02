// Ringback catalogue and question sets. One source for the page builder and the browser (data.js).
// No prices anywhere: every path ends in "Request a quote".
// Jan 2027: the shop buys iPhone and Samsung phones only.
export const CATS = [
  { id: "phones", name: "Phones", one: "phone", blurb: "iPhone and Samsung Galaxy" },
];

const P4 = ["128 GB", "256 GB", "512 GB", "1 TB"], P3 = P4.slice(0, 3), Q3 = P4.slice(1);
// [name, category, brand, versions, year]
const RAW = [
  ["iPhone 17 Pro Max", "phones", "Apple", Q3.concat(["2 TB"]), 2025], ["iPhone 17 Pro", "phones", "Apple", Q3, 2025],
  ["iPhone Air", "phones", "Apple", Q3, 2025], ["iPhone 17", "phones", "Apple", ["256 GB", "512 GB"], 2025],
  ["iPhone 16 Pro Max", "phones", "Apple", Q3, 2024], ["iPhone 16 Pro", "phones", "Apple", P4, 2024],
  ["iPhone 16 Plus", "phones", "Apple", P3, 2024], ["iPhone 16", "phones", "Apple", P3, 2024], ["iPhone 16e", "phones", "Apple", P3, 2025],
  ["iPhone 15 Pro Max", "phones", "Apple", Q3, 2023], ["iPhone 15 Pro", "phones", "Apple", P4, 2023],
  ["iPhone 15", "phones", "Apple", P3, 2023], ["iPhone 14 Pro Max", "phones", "Apple", P4, 2022],
  ["iPhone 14 Pro", "phones", "Apple", P4, 2022], ["iPhone 14", "phones", "Apple", P3, 2022],
  ["iPhone 13", "phones", "Apple", P3, 2021], ["iPhone 12", "phones", "Apple", ["64 GB", "128 GB", "256 GB"], 2020],
  ["Galaxy S25 Ultra", "phones", "Samsung", Q3, 2025], ["Galaxy S25+", "phones", "Samsung", ["256 GB", "512 GB"], 2025],
  ["Galaxy S25", "phones", "Samsung", ["128 GB", "256 GB"], 2025], ["Galaxy Z Fold7", "phones", "Samsung", Q3, 2025],
  ["Galaxy Z Flip7", "phones", "Samsung", ["256 GB", "512 GB"], 2025], ["Galaxy S24 Ultra", "phones", "Samsung", Q3, 2024],
  ["Galaxy S24", "phones", "Samsung", ["128 GB", "256 GB"], 2024], ["Galaxy S23 Ultra", "phones", "Samsung", Q3, 2023],
  ["Pixel 10 Pro", "phones", "Google", P4, 2025], ["Pixel 10", "phones", "Google", ["128 GB", "256 GB"], 2025],
  ["Pixel 9 Pro", "phones", "Google", P4, 2024], ["Pixel 9", "phones", "Google", ["128 GB", "256 GB"], 2024],
  ["Pixel 8", "phones", "Google", ["128 GB", "256 GB"], 2023],

  ["iPad Pro 13-inch (M4)", "tablets", "Apple", ["256 GB", "512 GB", "1 TB", "2 TB"], 2024],
  ["iPad Pro 11-inch (M4)", "tablets", "Apple", ["256 GB", "512 GB", "1 TB", "2 TB"], 2024],
  ["iPad Air 13-inch (M3)", "tablets", "Apple", P4, 2025], ["iPad Air 11-inch (M3)", "tablets", "Apple", P4, 2025],
  ["iPad Air 11-inch (M2)", "tablets", "Apple", P4, 2024], ["iPad mini (A17 Pro)", "tablets", "Apple", P3, 2024],
  ["iPad (A16)", "tablets", "Apple", P3, 2025], ["iPad (10th generation)", "tablets", "Apple", ["64 GB", "256 GB"], 2022],
  ["Galaxy Tab S10 Ultra", "tablets", "Samsung", ["256 GB", "512 GB", "1 TB"], 2024], ["Galaxy Tab S9", "tablets", "Samsung", ["128 GB", "256 GB"], 2023],

  ["MacBook Pro 16-inch (M4 Pro)", "laptops", "Apple", ["512 GB", "1 TB", "2 TB"], 2024],
  ["MacBook Pro 14-inch (M4)", "laptops", "Apple", ["512 GB", "1 TB", "2 TB"], 2024],
  ["MacBook Pro 14-inch (M3)", "laptops", "Apple", ["512 GB", "1 TB"], 2023],
  ["MacBook Air 15-inch (M4)", "laptops", "Apple", ["256 GB", "512 GB", "1 TB"], 2025],
  ["MacBook Air 13-inch (M4)", "laptops", "Apple", ["256 GB", "512 GB", "1 TB"], 2025],
  ["MacBook Air 13-inch (M3)", "laptops", "Apple", ["256 GB", "512 GB", "1 TB"], 2024],
  ["MacBook Air 13-inch (M2)", "laptops", "Apple", ["256 GB", "512 GB", "1 TB"], 2022],
  ["Surface Laptop 7", "laptops", "Microsoft", ["256 GB", "512 GB", "1 TB"], 2024],
  ["XPS 13", "laptops", "Dell", ["512 GB", "1 TB"], 2024],
  ["ThinkPad X1 Carbon", "laptops", "Lenovo", ["512 GB", "1 TB"], 2024],

  ["Apple Watch Ultra 2", "watches", "Apple", ["49 mm"], 2023], ["Apple Watch Series 11", "watches", "Apple", ["42 mm", "46 mm"], 2025],
  ["Apple Watch Series 10", "watches", "Apple", ["42 mm", "46 mm"], 2024], ["Apple Watch SE", "watches", "Apple", ["40 mm", "44 mm"], 2024],
  ["Galaxy Watch8", "watches", "Samsung", ["40 mm", "44 mm"], 2025], ["Galaxy Watch Ultra", "watches", "Samsung", ["47 mm"], 2024],

  ["PlayStation 5 Pro", "consoles", "Sony", ["2 TB"], 2024], ["PlayStation 5", "consoles", "Sony", ["Disc edition", "Digital edition"], 2020],
  ["Xbox Series X", "consoles", "Microsoft", ["1 TB", "2 TB"], 2020], ["Xbox Series S", "consoles", "Microsoft", ["512 GB", "1 TB"], 2020],
  ["Nintendo Switch 2", "consoles", "Nintendo", ["256 GB"], 2025], ["Nintendo Switch OLED", "consoles", "Nintendo", ["64 GB"], 2021],
];
export const slug = (s) => s.toLowerCase().replace(/\+/g, " plus").split(/[^a-z0-9]+/).filter(Boolean).join("-");
export const MODELS = RAW.filter(([, cat, brand]) => cat === "phones" && (brand === "Apple" || brand === "Samsung")).map(([name, cat, brand, sizes, year]) => ({ id: slug(name), name, cat, brand, sizes, year }));
export const POPULAR = ["iphone-17-pro-max", "iphone-16-pro", "iphone-15", "iphone-14", "galaxy-s25-ultra", "galaxy-s24-ultra", "galaxy-z-fold7", "galaxy-s25"];

// One question at a time. "sizes" is filled from the model. Each option: [value, title, help].
const POWER = { id: "power", q: "Does it turn on and work normally?", o: [["yes", "Yes, it all works", "Turns on, charges, and the screen, buttons, speakers and cameras work."], ["issue", "It turns on, but something's wrong", "For example a weak battery, a dead camera or a button that sticks."], ["no", "It won't turn on", "No picture and no power, even on the charger."]] };
const SCREEN = { id: "screen", q: "How does the screen look?", o: [["flawless", "No marks", "Clean glass, no scratches you can see."], ["scratched", "Light scratches", "A few fine marks that disappear when the screen is on."], ["cracked", "Cracked or lines", "Broken glass, dead spots, lines or burn-in."]] };
const BODY = (what) => ({ id: "body", q: "How does the " + what + " look?", o: [["mint", "Like new", "No dents or scuffs."], ["light", "Light wear", "Small scuffs from normal use."], ["heavy", "Heavy wear", "Dents, deep scratches or a cracked back."]] });
const LOCK = (acct) => ({ id: "lock", q: "Is it signed out of " + acct + " and reset?", o: [["ready", "Yes, it's reset", "Signed out and wiped. Ready to hand over."], ["notyet", "Not yet", "That's fine. The shop can walk you through it."], ["unsure", "I'm not sure", "The shop will check it with you."]] });
export const QUESTIONS = {
  phones: [
    { id: "power", q: "Does your phone turn on and can you unlock it?", o: [["yes", "Yes", "It powers up and you can get past the lock screen."], ["no", "No", "It won't turn on, or it's locked and you can't get in."]] },
    { id: "grade", q: "How would you describe the phone's condition?", grid: true, o: [
      ["sealed", "Sealed", "Brand new in the original box, never opened, plastic still on."],
      ["flawless", "Flawless", "No scratches, dents or marks anywhere. Everything works."],
      ["verygood", "Very good", "A few light marks you have to look for. Everything works."],
      ["good", "Good", "Visible scratches or scuffs from normal use. Everything works."],
      ["fair", "Fair", "Heavy wear, deep scratches or small dents. Everything still works."],
      ["broken", "Broken", "Cracked glass or back, screen lines, dead spots, or parts that don't work."]] },
    { id: "size", q: "How much storage does it have?", sizes: true },
    { id: "carrier", q: "Which carrier is it locked to?", o: [["unlocked", "Unlocked", "Works with any carrier."], ["att", "AT&T", ""], ["verizon", "Verizon", ""], ["tmobile", "T-Mobile", ""], ["other", "Another carrier", ""], ["unsure", "I'm not sure", "The shop will check."]] },
    LOCK("your Apple or Samsung account"),
  ],
  tablets: [
    { id: "size", q: "How much storage does it have?", sizes: true },
    { id: "conn", q: "Wi-Fi only, or Wi-Fi and cellular?", o: [["wifi", "Wi-Fi only", "No SIM slot or eSIM."], ["cell", "Wi-Fi + Cellular", "Has a SIM slot or eSIM."], ["unsure", "I'm not sure", "The shop will check."]] },
    POWER, SCREEN, BODY("back and edges"), LOCK("your Apple or Google account"),
  ],
  laptops: [
    { id: "size", q: "How much storage does it have?", sizes: true },
    POWER, SCREEN, BODY("case and keyboard"),
    { id: "charger", q: "Do you have the charger?", o: [["yes", "Yes", "The charger and cable that came with it."], ["no", "No", "Laptop only."]] },
    LOCK("your Apple or Microsoft account"),
  ],
  watches: [
    { id: "size", q: "Which case size is it?", sizes: true },
    { id: "conn", q: "GPS only, or GPS and cellular?", o: [["gps", "GPS only", ""], ["cell", "GPS + Cellular", "Can make calls without the phone nearby."], ["unsure", "I'm not sure", "The shop will check."]] },
    POWER, SCREEN, BODY("case and band"), LOCK("your Apple or Samsung account"),
  ],
  consoles: [
    { id: "size", q: "Which version is it?", sizes: true },
    POWER,
    { id: "extras", q: "What comes with it?", o: [["all", "Controller and cables", "At least one controller, the power cable and HDMI."], ["some", "Some of it", "Missing a controller or a cable."], ["none", "Console only", ""]] },
    BODY("console"), LOCK("your PlayStation, Xbox or Nintendo account"),
  ],
};
// Overall condition used in the quote form, worked out from the answers.
export const CONDS = [["new", "Like new"], ["good", "Good"], ["worn", "Worn"], ["faulty", "Cracked or faulty"], ["dead", "Won't turn on"]];
