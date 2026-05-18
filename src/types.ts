export type NavLink = {
  id: string;
  name: string;
  url: string;
  iconUrl: string;
};

export type NavGroup = {
  id: string;
  name: string;
  links: NavLink[];
};

export type SiteData = {
  title: string;
  subtitle: string;
  groups: NavGroup[];
};
