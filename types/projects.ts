export type Picture = {
  src: string;
  width: number;
  height: number;
  fills?: boolean;
};
export type ShowcaseProject = {
  slug: string;
  name: string;
  field: string;
  paper: string;
  picture: Picture;
};
const picture = (name: string, width: number, height: number, fills?: boolean): Picture => ({ src: `/images/projects/${name}.webp`, width, height, fills });
export const SHOWCASE: ShowcaseProject[] = [
  { slug: "carelectronic", name: "CarElectronic", field: "Autoservis, Liberec", paper: "#111110", picture: picture("carelectronic", 766, 456) },
  { slug: "dpf-renovace", name: "DPF Renovace", field: "Čištění filtrů, Liberec", paper: "#06120d", picture: picture("dpf-renovace", 766, 456) },
  { slug: "admin-system", name: "Admin systém", field: "Správa dvou webů", paper: "#0d1222", picture: picture("admin-system", 766, 456) },
  { slug: "bezecka-skola", name: "Běžecká škola Miloše Škorpila", field: "Kurzy a e-shop", paper: "#eaf5fb", picture: picture("bezecka-skola", 766, 456) },
  { slug: "3k-productions", name: "3K Productions", field: "Maturitní plesy na klíč", paper: "#1a1f5c", picture: picture("3k-productions", 1200, 900, true) },
  { slug: "vladimir-wunsch", name: "Vladimír Wünsch", field: "Byznys sparing partner", paper: "#0f1218", picture: picture("vladimir-wunsch", 800, 750, true) },
  { slug: "lumio", name: "Lumio", field: "Hra pro děti s autismem", paper: "#dff0ff", picture: picture("lumio", 638, 747) },
  { slug: "yumi", name: "Yumi", field: "Kalorie z fotky", paper: "#10240f", picture: picture("yumi", 1530, 561) },
  { slug: "potitko", name: "Potítko", field: "Kartičky na maturitu", paper: "#1b4d35", picture: picture("potitko", 1280, 720, true) },
  { slug: "chris", name: "CHRIS", field: "AI pro výzkumníky", paper: "#f3eee7", picture: picture("chris", 766, 456) },
];
export const VOUCHER_POST = picture("carelectronic-voucher", 864, 1080, true);
export const projectBySlug = (slug: string) => {
  const project = SHOWCASE.find((entry) => entry.slug === slug);
  if (!project) throw new Error(`Unknown project ${slug}`);
  return project;
};
export const CLIENT_PROJECTS = ["carelectronic", "dpf-renovace", "bezecka-skola", "3k-productions", "vladimir-wunsch"].map(projectBySlug);
export const OWN_PROJECTS = ["lumio", "yumi", "potitko", "chris"].map(projectBySlug);
export const PROJECTS_HREF = "/projekty";