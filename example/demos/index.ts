import type { ComponentType } from 'react';
import Basic from './basic';
import Contacts from './contacts';
import Header from './header';
import HideOnScroll from './hide-on-scroll';
import LiveSearch from './live-search';
import Minimal from './minimal';
import Playground from './playground';
import Recent from './recent';
import Rtl from './rtl';
import Themed from './themed';

export interface Demo {
  id: string;
  title: string;
  summary: string;
  component: ComponentType;
  /** Background of the screen behind the status bar. */
  color: string;
  dark?: boolean;
}

export const demos: Demo[] = [
  {
    id: 'basic',
    title: 'Filter a list',
    summary: 'Typing filters, Cancel restores',
    component: Basic,
    color: '#e5e5ea',
  },
  {
    id: 'live-search',
    title: 'Live search',
    summary: 'Debounce, loading, empty, error',
    component: LiveSearch,
    color: '#1d4ed8',
    dark: true,
  },
  {
    id: 'contacts',
    title: 'Contacts',
    summary: 'Sections and highlighted matches',
    component: Contacts,
    color: '#f2f2f7',
  },
  {
    id: 'recent',
    title: 'Recent searches',
    summary: 'Controlled value, ref methods',
    component: Recent,
    color: '#ffffff',
  },
  {
    id: 'hide-on-scroll',
    title: 'Hide on scroll',
    summary: 'Scroll down hides, up reveals',
    component: HideOnScroll,
    color: '#ffffff',
  },
  {
    id: 'header',
    title: 'In a header',
    summary: 'Between an avatar and a button',
    component: Header,
    color: '#0f766e',
    dark: true,
  },
  {
    id: 'minimal',
    title: 'Minimal',
    summary: 'Left aligned, no Cancel, no animation',
    component: Minimal,
    color: '#ffffff',
  },
  {
    id: 'themed',
    title: 'Themed',
    summary: 'Custom icons, colors and shadow',
    component: Themed,
    color: '#121212',
    dark: true,
  },
  { id: 'rtl', title: 'Right to left', summary: 'Arabic, mirrored layout', component: Rtl, color: '#f5f0e6' },
  {
    id: 'playground',
    title: 'Playground',
    summary: 'Change every option live',
    component: Playground,
    color: '#e5e5ea',
  },
];
