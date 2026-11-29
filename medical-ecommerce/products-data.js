/**
 * Srivari Industries (SI+) — Verified Product & Category Catalog
 * Canonical domain: https://srivarindustries.in
 */

const PRODUCT_CATEGORIES = [
    {
        id: "surgical-wear",
        label: "Surgical Wear",
        shortLabel: "Surgical Wear",
        description: "Protective SMS non-woven surgical gowns designed for operating theaters and dental procedures."
    },
    {
        id: "staff-wear",
        label: "Medical Staff Wear",
        shortLabel: "Staff Wear",
        description: "Clinical scrub suits, spunbond lab coats, and disposable aprons for hospital and laboratory personnel."
    },
    {
        id: "hospital-care",
        label: "Hospital & Patient Care",
        shortLabel: "Patient Care",
        description: "Breathable patient examination gowns and absorbent laminated draw sheets for wards and ICUs."
    },
    {
        id: "face-head-protection",
        label: "Face & Head Protection",
        shortLabel: "Face & Head",
        description: "3-ply meltblown surgical masks and elasticated spunbond bouffant caps for particulate containment."
    },
    {
        id: "dental-clinical",
        label: "Dental & Clinical Disposables",
        shortLabel: "Dental & Clinical",
        description: "Protective dental chair cover sets and anti-skid non-woven shoe covers for clinical hygiene."
    }
];

const PRODUCTS_DATA = [
    {
        id: "prod-surgeon-gown",
        slug: "disposable-surgeon-gown",
        title: "Disposable Surgeon Gown – 35 GSM SMS",
        shortTitle: "Disposable Surgeon Gown",
        category: "surgical-wear",
        categoryLabel: "Surgical Wear",
        image: "images/surgical-gown.webp",
        imageSm: "images/surgical-gown-sm.webp",
        imageAlt: "Folded blue 35 GSM SMS disposable surgeon gown manufactured by Srivari Industries",
        cardSpecs: [
            { label: "Material", value: "SMS Non-Woven" },
            { label: "Weight", value: "35 GSM" },
            { label: "Pack", value: "NOS: 1" }
        ],
        shortDesc: "Single-use 35 GSM SMS non-woven surgical gown with full sleeves and tie-back closure for surgical and dental protection.",
        specs: {
            material: "SMS (Spunbond-Meltblown-Spunbond) Non-Woven",
            gsm: "35 GSM",
            size: "Universal",
            color: "Blue",
            construction: "Tie-Back Closure, Full Sleeve",
            intendedUse: "Dental & Surgical Protection",
            sterility: "Single-use disposable (sterile or non-sterile supply confirmed on RFQ)",
            packaging: "Individual Pack (NOS: 1)",
            customization: "Custom GSM weights and bulk carton branding available on inquiry"
        },
        variants: {
            sizes: ["Universal"],
            colors: ["Blue"]
        },
        features: [
            "Constructed from breathable 35 GSM SMS non-woven fabric for extended clinical procedures.",
            "Provides a reliable protective barrier against fluid splashes and particulates.",
            "Adjustable tie-back design and full sleeves support a secure, comfortable fit.",
            "Single-use disposable format helps maintain procedural hygiene."
        ]
    },
    {
        id: "prod-scrub-suit",
        slug: "medical-scrub-suits",
        title: "Medical Scrub Suits – XS to XXL",
        shortTitle: "Medical Scrub Suits",
        category: "staff-wear",
        categoryLabel: "Medical Staff Wear",
        image: "images/scrub-suit.webp",
        imageSm: "images/scrub-suit-sm.webp",
        imageAlt: "Folded navy blue unisex V-neck medical scrub suit top and drawstring trousers",
        cardSpecs: [
            { label: "Sizes", value: "XS – XXL" },
            { label: "Colors", value: "5 Standard Shades" },
            { label: "Fit", value: "Unisex Set" }
        ],
        shortDesc: "Unisex V-neck scrub top with pockets and elastic-waist drawstring trousers engineered for hospital and clinic staff.",
        specs: {
            material: "Soft, breathable, durable textile blend (fabric weight confirmed per order)",
            gsm: "Standard & custom fabric weights available on inquiry",
            size: "XS, S, M, L, XL, XXL",
            color: "Navy Blue, Wine, Steel Grey, Hunter Green, Black",
            construction: "V-Neck Top with Pockets + Elastic Waist Pant with Drawstring",
            intendedUse: "Hospital, Surgical Ward, Dental & Clinical Staff",
            sterility: "Non-sterile reusable clinical staff apparel",
            packaging: "Individual Set Pack",
            customization: "Custom institutional embroidery, colors, and size ratios available"
        },
        variants: {
            sizes: ["XS", "S", "M", "L", "XL", "XXL"],
            colors: ["Navy Blue", "Wine", "Steel Grey", "Hunter Green", "Black"]
        },
        features: [
            "V-neck top with utility pockets paired with an elastic drawstring waist pant.",
            "Shrink-resistant, color-fast fabric designed for repeated institutional laundering.",
            "Unisex cut offering unrestricted movement across long clinical shifts.",
            "Available in five hospital-standard colorways across sizes XS through XXL."
        ]
    },
    {
        id: "prod-full-apron",
        slug: "disposable-full-aprons",
        title: "Disposable Full Aprons – NOS: 10",
        shortTitle: "Disposable Full Aprons",
        category: "staff-wear",
        categoryLabel: "Medical Staff Wear",
        image: "images/full-apron.webp",
        imageSm: "images/full-apron-sm.webp",
        imageAlt: "Blue waterproof disposable full-length protective apron with tie-back straps",
        cardSpecs: [
            { label: "Material", value: "Polyethylene" },
            { label: "Design", value: "Waterproof Tie-Back" },
            { label: "Pack", value: "NOS: 10" }
        ],
        shortDesc: "Waterproof polyethylene full-length protective apron with tie-back straps for medical, dental, laboratory, and industrial tasks.",
        specs: {
            material: "Polyethylene (PE) / Non-Woven Barrier Film",
            gsm: "25 – 40 GSM (Waterproof)",
            size: "Universal Standard",
            color: "White, Blue",
            construction: "Full-Length Coverage with Waist Tie-Back",
            intendedUse: "Medical, Dental, Laboratory, Food Handling & Industrial Use",
            sterility: "Single-use non-sterile hygienic barrier",
            packaging: "Pack of NOS: 10",
            customization: "Custom thickness and bulk dispenser packaging on inquiry"
        },
        variants: {
            sizes: ["Universal"],
            colors: ["White", "Blue"]
        },
        features: [
            "Waterproof polyethylene construction shields garments from liquid spills and contaminants.",
            "Simple halter and waist tie-back design allows quick donning and removal.",
            "Suitable across clinical examination rooms, laboratories, and utility areas.",
            "Supplied in convenient packs of NOS: 10 for institutional dispensing."
        ]
    },
    {
        id: "prod-half-apron",
        slug: "disposable-half-aprons",
        title: "Disposable Half Aprons",
        shortTitle: "Disposable Half Aprons",
        category: "staff-wear",
        categoryLabel: "Medical Staff Wear",
        image: "images/half-apron.webp",
        imageSm: "images/half-apron-sm.webp",
        imageAlt: "Blue non-woven disposable waist half apron with secure side tie straps",
        cardSpecs: [
            { label: "Material", value: "PE / Non-Woven PP" },
            { label: "Weight", value: "20 – 35 GSM" },
            { label: "Pack", value: "100 pcs / pack" }
        ],
        shortDesc: "Lightweight waist-length protective apron with tie straps for rapid donning during laboratory, ward, and clinic duties.",
        specs: {
            material: "Polyethylene / Non-Woven Polypropylene",
            gsm: "20 – 35 GSM",
            size: "Universal Waist Fit",
            color: "Blue, White",
            construction: "Waist-Tie Half Apron",
            intendedUse: "Clinical Duties, Diagnostic Labs & Utility Handling",
            sterility: "Single-use non-sterile disposable",
            packaging: "100 pcs / pack",
            customization: "Custom dimensions and GSM options on bulk request"
        },
        variants: {
            sizes: ["Universal"],
            colors: ["Blue", "White"]
        },
        features: [
            "Waist-length profile provides lower-body splash protection without restricting upper movement.",
            "Secure waist ties support rapid donning between routine procedures.",
            "Lightweight construction suitable for high-turnover clinical and lab environments."
        ]
    },
    {
        id: "prod-lab-coat",
        slug: "doctor-staff-lab-coat",
        title: "Doctor & Staff Spunbond Lab Coats",
        shortTitle: "Spunbond Lab Coats",
        category: "staff-wear",
        categoryLabel: "Medical Staff Wear",
        image: "images/lab-coat.webp",
        imageSm: "images/lab-coat-sm.webp",
        imageAlt: "White disposable spunbond medical lab coat with snap buttons and front pockets",
        cardSpecs: [
            { label: "Material", value: "SMS Non-Woven" },
            { label: "Weight", value: "45 – 60 GSM" },
            { label: "Sizes", value: "M, L, XL" }
        ],
        shortDesc: "Professional lapel-collar disposable lab coat with front snap closures and two lower storage pockets for doctors and lab technicians.",
        specs: {
            material: "Heavy-Duty SMS Non-Woven",
            gsm: "45 – 60 GSM",
            size: "M, L, XL",
            color: "White, Blue",
            construction: "Lapel Collar, Front Snap Buttons, 2 Lower Pockets",
            intendedUse: "Physicians, Diagnostic Laboratories, Visitor & Inspection Staff",
            sterility: "Single-use non-sterile polybagged pack",
            packaging: "10 pcs / pack",
            customization: "Custom size assortments and carton labeling available"
        },
        variants: {
            sizes: ["M", "L", "XL"],
            colors: ["White", "Blue"]
        },
        features: [
            "Tailored lapel collar and front snap-button closure present a neat clinical appearance.",
            "Two deep front pockets accommodate diagnostic pens, notebooks, and small instruments.",
            "45–60 GSM SMS non-woven fabric offers splash protection during lab and outpatient rounds."
        ]
    },
    {
        id: "prod-draw-sheets",
        slug: "medical-disposable-draw-sheets",
        title: "Medical Disposable Draw Sheets",
        shortTitle: "Disposable Draw Sheets",
        category: "hospital-care",
        categoryLabel: "Hospital & Patient Care",
        image: "images/draw-sheets.webp",
        imageSm: "images/draw-sheets-sm.webp",
        imageAlt: "Neatly folded stack of light blue medical disposable draw sheets on stainless steel trolley",
        cardSpecs: [
            { label: "Material", value: "Spunbond + PE" },
            { label: "Weight", value: "40 – 60 GSM" },
            { label: "Pack", value: "25 pcs / pack" }
        ],
        shortDesc: "Absorbent 2-ply spunbond and PE-laminated bed draw sheets providing mattress protection and patient transfer support.",
        specs: {
            material: "2-Ply Spunbond Non-Woven + Polyethylene (PE) Laminated Backing",
            gsm: "40 – 60 GSM",
            size: "Standard Hospital Bed Size",
            color: "Light Blue",
            construction: "Absorbent Top Layer with Leak-Resistant Backing",
            intendedUse: "Hospital Beds, ICUs, Recovery Wards & Stretchers",
            sterility: "Single-use hygienic pack (sterile options confirmed on RFQ)",
            packaging: "25 pcs / pack",
            customization: "Custom sheet dimensions and GSM laminations available"
        },
        variants: {
            sizes: ["Standard Hospital Bed"],
            colors: ["Light Blue"]
        },
        features: [
            "Soft spunbond top layer provides gentle skin contact for bedbound patients.",
            "PE-laminated underside helps prevent moisture strike-through onto mattresses.",
            "High tear strength supports routine patient repositioning and ward turnover."
        ]
    },
    {
        id: "prod-patient-gown",
        slug: "comfort-patient-gown",
        title: "Comfort Patient Gowns",
        shortTitle: "Comfort Patient Gowns",
        category: "hospital-care",
        categoryLabel: "Hospital & Patient Care",
        image: "images/patient-gown.webp",
        imageSm: "images/patient-gown-sm.webp",
        imageAlt: "Light blue breathable disposable comfort patient gown with back-tie closure",
        cardSpecs: [
            { label: "Material", value: "Spunbond Non-Woven" },
            { label: "Weight", value: "30 – 40 GSM" },
            { label: "Pack", value: "10 units / polybag" }
        ],
        shortDesc: "Breathable hydrophilic spunbond patient gown with overlapping back-tie design for patient modesty and clinical access.",
        specs: {
            material: "Breathable Hydrophilic Spunbond Non-Woven",
            gsm: "30 – 40 GSM",
            size: "Universal",
            color: "Light Blue",
            construction: "Short Sleeve, Overlapping Back-Tie",
            intendedUse: "Hospitals, Outpatient Clinics & Diagnostic Imaging Centers",
            sterility: "Single-use non-sterile hygienic polybag",
            packaging: "10 units / polybag",
            customization: "Custom lengths, colors, and bulk hospital packaging on request"
        },
        variants: {
            sizes: ["Universal"],
            colors: ["Light Blue"]
        },
        features: [
            "Soft, non-irritating hydrophilic spunbond material enhances patient comfort.",
            "Overlapping back-tie closure maintains modesty while enabling clinical examination.",
            "Single-use format streamlines outpatient and inpatient ward turnover."
        ]
    },
    {
        id: "prod-face-mask",
        slug: "3-ply-surgical-face-mask",
        title: "3-Ply Surgical Face Masks with Meltblown",
        shortTitle: "3-Ply Surgical Face Masks",
        category: "face-head-protection",
        categoryLabel: "Face & Head Protection",
        image: "images/face-mask.webp",
        imageSm: "images/face-mask-sm.webp",
        imageAlt: "Light blue 3-ply disposable surgical face masks with meltblown layer and soft earloops",
        cardSpecs: [
            { label: "Structure", value: "SMS 3-Ply (25+25+25)" },
            { label: "Closure", value: "Earloop + Nose Pin" },
            { label: "Pack", value: "50 pcs / box" }
        ],
        shortDesc: "Triple-layer surgical mask combining spunbond outer/inner layers with a central meltblown filter, nose strip, and soft earloops.",
        specs: {
            material: "Spunbond + Meltblown + Spunbond (3-Ply Non-Woven)",
            gsm: "25 + 25 + 25 GSM",
            size: "Standard Adult",
            color: "Blue",
            construction: "3-Ply Pleated Earloop with Adjustable Nose Pin",
            intendedUse: "Surgical, Dental, Outpatient & General Healthcare Use",
            sterility: "Single-use hygienic box (sterile/non-sterile specs confirmed on RFQ)",
            packaging: "50 pcs / inner box",
            customization: "Custom box counts and distributor carton branding available"
        },
        variants: {
            sizes: ["Standard Adult"],
            colors: ["Blue"]
        },
        features: [
            "Three-layer spunbond-meltblown-spunbond construction for everyday clinical barrier use.",
            "Integrated malleable nose strip contours cleanly across the nasal bridge.",
            "Soft elastic earloops minimize ear fatigue during prolonged clinical shifts."
        ]
    },
    {
        id: "prod-bouffant-cap",
        slug: "disposable-bouffant-hair-caps",
        title: "Disposable Bouffant Hair Caps",
        shortTitle: "Disposable Bouffant Caps",
        category: "face-head-protection",
        categoryLabel: "Face & Head Protection",
        image: "images/bouffant-cap.webp",
        imageSm: "images/bouffant-cap-sm.webp",
        imageAlt: "Stacked blue disposable spunbond bouffant hair caps with elasticated band",
        cardSpecs: [
            { label: "Material", value: "Spunbond PP" },
            { label: "Weight", value: "12 – 16 GSM" },
            { label: "Pack", value: "100 pcs / bag" }
        ],
        shortDesc: "Lightweight, breathable 21-inch elasticated spunbond polypropylene bouffant caps for full hair containment.",
        specs: {
            material: "100% Spunbond Polypropylene",
            gsm: "12 – 16 GSM",
            size: "21 Inches Universal",
            color: "Blue",
            construction: "Latex-Free Elasticated Band",
            intendedUse: "Operating Theaters, Diagnostic Labs & Controlled Areas",
            sterility: "Single-use non-sterile hygienic polybag",
            packaging: "100 pcs / bag",
            customization: "Alternative GSM weights and colors available for bulk orders"
        },
        variants: {
            sizes: ["21 Inches Universal"],
            colors: ["Blue"]
        },
        features: [
            "Full 21-inch coverage prevents stray hair shedding in clinical and lab zones.",
            "Lightweight 12–16 GSM spunbond fabric reduces heat buildup during long shifts.",
            "Soft latex-free elastic band secures comfortably around the hairline."
        ]
    },
    {
        id: "prod-dental-chair-cover",
        slug: "dental-chair-protective-cover-set",
        title: "Dental Chair Protective Cover Sets",
        shortTitle: "Dental Chair Cover Sets",
        category: "dental-clinical",
        categoryLabel: "Dental & Clinical Disposables",
        image: "images/dental-chair-cover.webp",
        imageSm: "images/dental-chair-cover-sm.webp",
        imageAlt: "Folded blue non-woven laminated dental chair protective sleeve and headrest cover set",
        cardSpecs: [
            { label: "Material", value: "Laminated Non-Woven" },
            { label: "Weight", value: "30 – 45 GSM" },
            { label: "Pack", value: "1 Full Set / Pouch" }
        ],
        shortDesc: "Complete disposable sleeve set covering dental chair backrest, seat, headrest, and armrests between patient procedures.",
        specs: {
            material: "Fluid-Resistant Polyethylene / Non-Woven Laminated",
            gsm: "30 – 45 GSM",
            size: "Universal Dental Chair Fit",
            color: "Blue",
            construction: "Multi-Piece Chair, Headrest & Armrest Sleeve Set",
            intendedUse: "Dental Clinics & Operatories",
            sterility: "Single-use hygienic pouch pack",
            packaging: "1 Full Set / Pouch",
            customization: "Custom sleeve counts and operatory pack configurations on inquiry"
        },
        variants: {
            sizes: ["Universal Dental Chair"],
            colors: ["Blue"]
        },
        features: [
            "Provides comprehensive barrier coverage for chair upholstery, headrest, and armrests.",
            "Fluid-resistant laminated surface shields equipment from aerosols and splashes.",
            "Elasticated sleeve edges fit standard dental chair profiles and simplify turnover."
        ]
    },
    {
        id: "prod-shoe-cover",
        slug: "non-woven-anti-skid-shoe-covers",
        title: "Non-Woven Anti-Skid Shoe Covers",
        shortTitle: "Anti-Skid Shoe Covers",
        category: "dental-clinical",
        categoryLabel: "Dental & Clinical Disposables",
        image: "images/shoe-cover.webp",
        imageSm: "images/shoe-cover-sm.webp",
        imageAlt: "Blue non-woven disposable anti-skid shoe covers with white elastic cuffs",
        cardSpecs: [
            { label: "Material", value: "Non-Woven PP" },
            { label: "Weight", value: "30 – 40 GSM" },
            { label: "Pack", value: "100 pcs / pack" }
        ],
        shortDesc: "Slip-on polypropylene shoe covers featuring elasticated ankle cuffs and textured anti-skid soles for clinical and lab floors.",
        specs: {
            material: "100% Polypropylene Non-Woven with Textured Base",
            gsm: "30 – 40 GSM",
            size: "Universal Footwear Fit",
            color: "Blue",
            construction: "Elasticated Slip-On with Anti-Skid Sole Pattern",
            intendedUse: "Operating Zones, Laboratories, Clinics & Visitor Areas",
            sterility: "Single-use non-sterile bulk pack",
            packaging: "100 pcs / pack",
            customization: "Custom GSM thickness and bulk dispenser cartons on inquiry"
        },
        variants: {
            sizes: ["Universal"],
            colors: ["Blue"]
        },
        features: [
            "Textured underside pattern improves traction on smooth hospital and lab flooring.",
            "Durable elastic ankle cuff holds securely over standard clinical footwear.",
            "Helps reduce outdoor dust and particulate transfer into sensitive clinical zones."
        ]
    }
];
