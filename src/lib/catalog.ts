import heroCups from "@/assets/hero-cups.jpg";
import comboBox from "@/assets/combo-box.jpg";
import oreoSquare from "@/assets/oreo-crunch-square.jpg.asset.json";
import oreoPhoto from "@/assets/oreo-crunch-photo.jpg.asset.json";
import brownieSquare from "@/assets/brownie-overload-square.jpg.asset.json";
import browniePhoto from "@/assets/brownie-overload-photo.jpg.asset.json";
import snickSquare from "@/assets/snick-treat-square.jpg.asset.json";
import snickPhoto from "@/assets/snick-treat-photo.jpg.asset.json";
import nuttySquare from "@/assets/nutty-affair-square.jpg.asset.json";
import nuttyPhoto from "@/assets/nutty-affair-photo.jpg.asset.json";

export type ProductKind = "flavour" | "combo";

export type Product = {
  id: string;
  name: string;
  kind: ProductKind;
  description: string;
  story: string;
  notes: string[];
  /** Square shot used on cards. */
  image: string;
  /** Full landscape photo for the product page (flavours carry the branded original). */
  photo?: string;
  defaultPrice: number;
  bestseller?: boolean;
  /** For combos: what's inside the box. */
  contents?: string[];
  /** For combos: flavour ids and quantities, used to show savings. */
  includes?: { id: string; qty: number }[];
};

export const HERO_IMAGE = heroCups;

export const PRODUCTS: Product[] = [
  {
    id: "oreo-crunch",
    name: "Oreo Crunch",
    kind: "flavour",
    description: "Chocolate combined with the irresistible crunch of Oreo cookies.",
    story:
      "A crisp chocolate shell filled with silky cookies-and-cream mousse and finished with a generous crunch of Oreo crumbs. Every spoon is creamy, crunchy and chocolatey.",
    notes: ["Cookies & cream", "Crunchy", "Silky mousse"],
    image: oreoSquare.url,
    photo: oreoPhoto.url,
    defaultPrice: 149,
    bestseller: true,
  },
  {
    id: "brownie-overload",
    name: "Brownie Overload",
    kind: "flavour",
    description: "Rich, fudgy and intensely chocolatey.",
    story:
      "For the serious chocolate lover. Dark ganache, chunks of gooey brownie and a slow drizzle of molten chocolate, all held in our signature chocolate cup.",
    notes: ["Fudgy", "Dark chocolate", "Intense"],
    image: brownieSquare.url,
    photo: browniePhoto.url,
    defaultPrice: 169,
    bestseller: true,
  },
  {
    id: "snick-treat",
    name: "Snick Treat",
    kind: "flavour",
    description: "Inspired by chocolate, caramel and peanuts.",
    story:
      "Milk chocolate mousse layered with golden caramel and roasted peanuts. Sweet, salty and impossible to share.",
    notes: ["Caramel", "Roasted peanuts", "Sweet & salty"],
    image: snickSquare.url,
    photo: snickPhoto.url,
    defaultPrice: 179,
  },
  {
    id: "nutty-affair",
    name: "Nutty Affair",
    kind: "flavour",
    description: "A delightful chocolate treat with rich nutty flavours.",
    story:
      "Hazelnut praline mousse crowned with toasted hazelnuts, almonds and pistachios. A rich, nutty love letter to chocolate.",
    notes: ["Hazelnut praline", "Toasted nuts", "Rich"],
    image: nuttySquare.url,
    photo: nuttyPhoto.url,
    defaultPrice: 179,
  },
  {
    id: "signature-four",
    name: "The Signature Four",
    kind: "combo",
    description: "One of every flavour in a gold-ribboned gift box.",
    story:
      "Can't decide? Don't. The Signature Four brings all our cups together in one beautiful box, perfect for gifting or a very good evening in.",
    notes: ["Gift box", "All 4 flavours", "Best value"],
    image: comboBox,
    defaultPrice: 599,
    contents: ["1 × Oreo Crunch", "1 × Brownie Overload", "1 × Snick Treat", "1 × Nutty Affair"],
    includes: [
      { id: "oreo-crunch", qty: 1 },
      { id: "brownie-overload", qty: 1 },
      { id: "snick-treat", qty: 1 },
      { id: "nutty-affair", qty: 1 },
    ],
  },
  {
    id: "party-pack",
    name: "Chocolate Party Pack",
    kind: "combo",
    description: "Eight cups, two of each flavour. Made for sharing.",
    story:
      "Birthdays, movie nights, office treats. Two of every flavour, packed and ready for a crowd of chocolate lovers.",
    notes: ["8 cups", "Two of each", "Party ready"],
    image: heroCups,
    defaultPrice: 1149,
    contents: ["2 × Oreo Crunch", "2 × Brownie Overload", "2 × Snick Treat", "2 × Nutty Affair"],
    includes: [
      { id: "oreo-crunch", qty: 2 },
      { id: "brownie-overload", qty: 2 },
      { id: "snick-treat", qty: 2 },
      { id: "nutty-affair", qty: 2 },
    ],
  },
];

export const FLAVOURS = PRODUCTS.filter((p) => p.kind === "flavour");
export const COMBOS = PRODUCTS.filter((p) => p.kind === "combo");

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
