export interface ExternalFlowerLink {
  href: string;
  label: string;
}

export type FlowerExperience = "wand" | "drive-link" | "playlist" | "fairy-tale" | "video" | "puzzle" | "letter";

export function flowerExperience(index: number): FlowerExperience {
  if (index === 0) return "wand";
  if (index === 1) return "drive-link";
  if (index === 2) return "playlist";
  if (index === 3) return "fairy-tale";
  if (index === 4) return "video";
  if (index === 5) return "puzzle";
  return "letter";
}

export function externalLinkForFlower(index: number): ExternalFlowerLink | null {
  if (index !== 1) return null;
  return {
    href: "https://drive.google.com/drive/folders/1pPUBRBiRpQCdo8aihUYA2NlPFxtqBcWL?usp=drive_link",
    label: "Ver películas de Harry Potter",
  };
}
