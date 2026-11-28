import baguioBurnhamPark from "@/assets/photos/baguio-burnham-park-800.webp";
import baguioMountainsSmall from "@/assets/photos/baguio-mountains-800.webp";
import baguioMountainsLarge from "@/assets/photos/baguio-mountains-1600.webp";
import baguioPines from "@/assets/photos/baguio-pines-800.webp";
import banaueTerraces from "@/assets/photos/banaue-terraces-800.webp";
import sagadaSeaOfClouds from "@/assets/photos/sagada-sea-of-clouds-800.webp";

export type Photo = {
  src: string;
  description: string;
  photographer: string;
  photographerUrl: string;
};

export const HERO_PHOTO = {
  small: baguioMountainsSmall,
  large: baguioMountainsLarge,
  description: "Baguio and the Cordillera mountains",
  photographer: "Ivan Arcilla",
  photographerUrl: "https://unsplash.com/@ivanarc",
};

type RoutePhotoEntry = {
  stops: [string, string];
  photo: Photo;
};

const ROUTE_PHOTOS: RoutePhotoEntry[] = [
  {
    stops: ["cubao", "baguio"],
    photo: {
      src: baguioPines,
      description: "Pine forest and houses in Baguio",
      photographer: "Lyra Joson",
      photographerUrl: "https://unsplash.com/@lyra_nation",
    },
  },
  {
    stops: ["pasay", "baguio"],
    photo: {
      src: baguioBurnhamPark,
      description: "Boats on the lake at Burnham Park, Baguio",
      photographer: "Gian Paul Guinto",
      photographerUrl: "https://unsplash.com/@theaurumera",
    },
  },
  {
    stops: ["cubao", "banaue"],
    photo: {
      src: banaueTerraces,
      description: "Batad rice terraces near Banaue",
      photographer: "Omri D. Cohen",
      photographerUrl: "https://unsplash.com/@omridcohen",
    },
  },
  {
    stops: ["baguio", "sagada"],
    photo: {
      src: sagadaSeaOfClouds,
      description: "Sea of clouds at Marlboro Hill, Sagada",
      photographer: "Ruby Jane Motilla",
      photographerUrl: "https://unsplash.com/@rubymotilla",
    },
  },
];

export function getRoutePhoto(firstSlug: string, secondSlug: string): Photo | undefined {
  const entry = ROUTE_PHOTOS.find(
    ({ stops: [stopA, stopB] }) =>
      (stopA === firstSlug && stopB === secondSlug) ||
      (stopA === secondSlug && stopB === firstSlug),
  );

  return entry?.photo;
}

export const PHOTO_CREDITS = [HERO_PHOTO, ...ROUTE_PHOTOS.map((entry) => entry.photo)];
