
// SINGLE SOURCE OF TRUTH for website images.

export const GALLERY = [
  { src: "/images/nyungwe/nyungwe-canopy-walkway.jpg", alt: "Canopy walkway suspended above the green rainforest", cat: "nyungwe" },
  { src: "/images/nyungwe/nyungwe-hiking-trail.jpg", alt: "Wooden steps on a hiking trail through mossy rainforest", cat: "nyungwe" },
  { src: "/images/nyungwe/nyungwe-canopy-bridge-mist.jpg", alt: "Hiker crossing a suspension bridge above misty forested hills", cat: "nyungwe" },
  { src: "/images/nyungwe/nyungwe-forest-waterfall.jpg", alt: "Waterfall dropping into a pool in lush rainforest", cat: "nyungwe" },

  { src: "/images/volcanoes/mountain-gorilla-with-young.jpg", alt: "Mountain gorilla holding its young in green forest", cat: "volcanoes" },
  { src: "/images/volcanoes/musanze-volcano-view.jpg", alt: "Volcano rising above Musanze town and farmland under a blue sky", cat: "volcanoes" },
  { src: "/images/volcanoes/volcano-lens-clouds.jpg", alt: "Green volcano under lens-shaped clouds above terraced fields", cat: "volcanoes" },
  { src: "/images/volcanoes/karisimbi-virunga-view.jpg", alt: "Mount Karisimbi in the Virunga range wearing a cap of cloud", cat: "volcanoes" },

  { src: "/images/akagera/akagera-zebras-herd.jpg", alt: "Herd of zebras grazing on green grassland", cat: "akagera" },
  { src: "/images/akagera/akagera-lion-and-safari-vehicle.jpg", alt: "Lion walking through tall grass beside a safari vehicle", cat: "akagera" },
  { src: "/images/akagera/akagera-welcome-sign.jpg", alt: "Welcome to Akagera National Park sign beside a dirt track", cat: "akagera" },
  { src: "/images/akagera/akagera-zebras-and-antelope.jpg", alt: "Zebras and antelope in long grass with hills behind", cat: "akagera" },
  { src: "/images/akagera/akagera-ridge-road-safari.jpg", alt: "Safari vehicle on a dirt road through hilly bushland", cat: "akagera" },
  { src: "/images/akagera/akagera-rhinos-giraffes-lake.jpg", alt: "Rhinos and giraffes beside a lake with a safari vehicle", cat: "akagera" },

  { src: "/images/lakes/lake-kivu-fishing-boats.jpg", alt: "Traditional wooden fishing boats on calm lake water", cat: "lakes" },
  { src: "/images/lakes/lake-kivu-lakeside-garden.jpg", alt: "Lakeside garden with palm trees, parasols and loungers by the water", cat: "lakes" },
  { src: "/images/lakes/kibuye-lake-peninsula.jpg", alt: "Wooded peninsula with a white building on a blue lake near Kibuye", cat: "lakes" },
  { src: "/images/lakes/crater-lake-aerial.jpg", alt: "Aerial view of a blue crater lake ringed by forest", cat: "lakes" },

  { src: "/images/hotels/akagera-game-lodge-entrance.jpg", alt: "Entrance of Akagera Game Lodge at dusk", cat: "hotels" },
  { src: "/images/hotels/magashi-camp-bedroom.jpg", alt: "Safari camp bedroom with timber beams and a tented ceiling", cat: "hotels" },

  { src: "/images/about/about-guides-bush-picnic-1.jpg", alt: "Safari guides in khaki uniforms preparing drinks at a bush picnic", cat: "about" },
  { src: "/images/about/about-safari-vehicle-gate.jpg", alt: "Guides standing by a green safari vehicle at a park gate", cat: "about" },
  { src: "/images/about/about-visitors-picnic-sign.jpg", alt: "Two visitors smiling on a picnic site sign in the bush", cat: "about" },
  { src: "/images/about/about-guides-bush-picnic-2.jpg", alt: "Guides sharing a toast at a bush picnic beside a river", cat: "about" },
  { src: "/images/about/about-guides-with-child.jpg", alt: "Guides and a young visitor talking at a thatched park entrance", cat: "about" },
  { src: "/images/about/about-guides-bush-picnic-3.jpg", alt: "Guides serving a bush picnic table with a river behind", cat: "about" },

  { src: "/images/experiences/safari-4x4-sand.jpg", alt: "Sand-coloured safari 4x4 parked under trees", cat: "experiences" },
  { src: "/images/experiences/safari-4x4-green.jpg", alt: "Green safari 4x4 with a roof rack on a town road", cat: "experiences" },
];

export const CATEGORIES = [
  ["nyungwe", "Nyungwe Forest"],
  ["volcanoes", "Volcanoes & Gorillas"],
  ["akagera", "Akagera Safari"],
  ["lakes", "Lakes"],
  ["hotels", "Stays"],
  ["about", "Our Guides"],
  ["experiences", "Safari Vehicles"],
];

const bySrc = (name) => {
  const g = GALLERY.find((x) => x.src.endsWith(name));
  return { src: g.src, alt: g.alt };
};

export const IMAGES = {
  hero: {
    src: "/images/hero/nyungwe-canopy-walkway.jpg",
    alt: "Canopy walkway suspended above the green rainforest",
    kind: "forest",
  },
  popular: {
    "kigali-city": { src: "", alt: "Kigali city", kind: "city" },
    "lake-kivu": { ...bySrc("lake-kivu-fishing-boats.jpg"), kind: "lake" },
    "volcanoes-national-park": { ...bySrc("mountain-gorilla-with-young.jpg"), kind: "forest" },
    "akagera-national-park": { ...bySrc("akagera-zebras-herd.jpg"), kind: "savannah" },
  },
  about: { ...bySrc("about-guides-bush-picnic-1.jpg"), kind: "forest" },
  climate: { ...bySrc("nyungwe-forest-waterfall.jpg"), kind: "forest" },
  cta: { ...bySrc("lake-kivu-fishing-boats.jpg"), kind: "lake" },
};

const COVER = {
  ...IMAGES.popular,
  "nyungwe-national-park": { ...bySrc("nyungwe-canopy-walkway.jpg"), kind: "forest" },
  "gishwati-mukura-national-park": { ...bySrc("nyungwe-forest-waterfall.jpg"), kind: "forest" },
  "lake-burera": { ...bySrc("crater-lake-aerial.jpg"), kind: "lake" },
  "lake-ruhondo": { ...bySrc("kibuye-lake-peninsula.jpg"), kind: "lake" },
  "lake-muhazi": { ...bySrc("lake-kivu-lakeside-garden.jpg"), kind: "lake" },
  "lake-ihema": { ...bySrc("akagera-rhinos-giraffes-lake.jpg"), kind: "lake" },
};

export const GALLERY_FOR = {
  "nyungwe-national-park": "nyungwe",
  "volcanoes-national-park": "volcanoes",
  "akagera-national-park": "akagera",
  "lake-kivu": "lakes",
  "gishwati-mukura-national-park": "nyungwe",
  "lake-burera": "lakes",
  "lake-ruhondo": "lakes",
  "lake-muhazi": "lakes",
  "lake-ihema": "akagera",
};

export const KIND_BY_CATEGORY = {
  "national-park": "forest",
  lake: "lake",
  mountain: "forest",
  wildlife: "savannah",
  culture: "city",
  museum: "city",
  city: "city",
};

export const imageFor = (d) =>
  COVER[d.slug] ||
  (d.image_url
    ? { src: d.image_url, alt: d.name, kind: "forest" }
    : {
        src: "",
        alt: d.name,
        kind: KIND_BY_CATEGORY[d.category_slug] || "forest",
      });

export const galleryOf = (cat) =>
  GALLERY.filter((g) => g.cat === cat);