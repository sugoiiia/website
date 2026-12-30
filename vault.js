/* ─────────────────────────────────────────
   vault.js: the map of the site.
   Drives the sidebar file tree, the graph view, and linked notes.

   Adding a page:
     1. add an entry below (id must match the page's <body data-note="...">)
     2. parent = the folder it lives under in the sidebar (or null)
     3. tags   = which tag nodes it connects to in the graph
     4. links  = any extra notes it should connect to
   urls leave off .html: GitHub Pages serves about.html at /about.
   ───────────────────────────────────────── */

window.VAULT = {
  profile: {
    name: 'Aahil Ansari',
    sub: 'mech eng · ualberta',
    photo: 'headshot/headshot-hiking.jpg',
    socials: [
      { label: 'email',    href: 'mailto:aahil2@ualberta.ca' },
      { label: 'github',   href: 'https://github.com/sugoiiia' },
      { label: 'linkedin', href: 'https://www.linkedin.com/in/aahil-ansari-477451265/' }
    ]
  },

  tags: ['mechanical', 'electrical', 'software', 'research', 'personal'],

  notes: [
    { id: 'about',       title: 'About',       url: 'about',       parent: null, tags: [], links: ['now', 'work', 'photography', 'piano', 'rl-research', 'tissue-engineering-research'] },
    // sections of the About page: shown in the sidebar only (section: true keeps them out of the graph)
    { id: 'about-education',    title: 'Education',            url: 'about#education',    parent: 'about', section: true },
    { id: 'about-experience',   title: 'Experience',           url: 'about#experience',   parent: 'about', section: true },
    { id: 'about-skills',       title: 'Skills',               url: 'about#skills',       parent: 'about', section: true },
    { id: 'about-publications', title: 'Publications',         url: 'about#publications', parent: 'about', section: true },
    { id: 'about-awards',       title: 'Awards & credentials', url: 'about#awards',       parent: 'about', section: true },
    { id: 'about-contact',      title: 'Contact',              url: 'about#contact',      parent: 'about', section: true },
    { id: 'now',         title: 'Status Update',         url: 'now',         parent: null, tags: ['personal'], links: ['arvp', 'paper-segmentation', 'rc-car', 'hackathons'] },
    { id: 'work',        title: 'Work',        url: 'work',        parent: null, tags: [] },
    { id: 'publications',       title: 'Publications',            url: 'publications',            parent: null, tags: ['research'], links: ['about'] },
    { id: 'paper-segmentation', title: 'Mask Reliability',        url: 'papers/mask-reliability', parent: 'publications', tags: ['research', 'software'] },
    { id: 'paper-ocr',          title: 'Oxygen Phases',           url: 'papers/ocr-phases',       parent: 'publications', tags: ['research'], links: ['tissue-engineering-research'] },
    { id: 'paper-cd36',         title: 'CD36 & Microgravity',     url: 'papers/cd36-microgravity', parent: 'publications', tags: ['research'], links: ['tissue-engineering-research'] },
    { id: 'photography', title: 'Photography', url: 'photography', parent: null, tags: ['personal'] },
    { id: 'photos-hawaii',  title: 'Hawaii',            url: 'photography#hawaii',            parent: 'photography', tags: [] },
    { id: 'photos-halifax', title: 'Halifax',           url: 'photography#halifax',           parent: 'photography', tags: [] },
    { id: 'photos-umrah',   title: 'Umrah',             url: 'photography#umrah',             parent: 'photography', tags: [] },
    { id: 'photos-toronto', title: 'Toronto Auto Show', url: 'photography#toronto-auto-show', parent: 'photography', tags: [] },
    { id: 'uses',        title: 'Tools',        url: 'uses',        parent: null, tags: ['personal'],
      links: ['photography', 'zenon', 'aero-misc-design', 'rc-car', 'aero-labview-motor-control', 'rl-research', 'ams-robot', 'aero-static-testing-jig', 'arvp-front-panel'] },
    { id: 'things-that-broke', title: 'Things That Broke', url: 'things-that-broke', parent: null, tags: ['personal'],
      links: ['aero-static-testing-jig', 'arvp-claw-retractor', 'arvp', 'rc-car-drivetrain', 'rc-car-wheel-assemblies', 'ams-robot', 'aero-labview-motor-control'] },
    { id: 'piano',       title: 'Piano',       url: 'piano',       parent: null, tags: ['personal'] },

    { id: 'aerospace-research',          title: 'Aerospace Research', url: 'projects/aerospace-research',          parent: 'work', tags: ['mechanical', 'electrical', 'software'] },
    { id: 'aero-labview-motor-control',  title: 'LabVIEW Motor Control', url: 'projects/aero-labview-motor-control', parent: 'aerospace-research', tags: ['software', 'electrical'] },
    { id: 'aero-static-testing-jig',     title: 'Static Testing Jig',  url: 'projects/aero-static-testing-jig',    parent: 'aerospace-research', tags: ['mechanical', 'electrical'] },
    { id: 'aero-dynamic-testing-jig',    title: 'Dynamic Testing Jig', url: 'projects/aero-dynamic-testing-jig',   parent: 'aerospace-research', tags: ['mechanical', 'software'] },
    { id: 'aero-misc-design',            title: 'Other Lab Work', url: 'projects/aero-misc-design',          parent: 'aerospace-research', tags: ['mechanical', 'electrical', 'software'] },

    { id: 'arvp',                title: 'Underwater Robotics',            url: 'projects/arvp',                parent: 'work', tags: ['mechanical', 'electrical'] },
    { id: 'arvp-claw-retractor', title: 'Claw Retractor',  url: 'projects/arvp-claw-retractor', parent: 'arvp', tags: ['mechanical'] },
    { id: 'arvp-battery-pod',    title: 'Battery Pod',     url: 'projects/arvp-battery-pod',    parent: 'arvp', tags: ['mechanical', 'electrical'] },
    { id: 'arvp-floaty-holder',  title: 'Floaty Holder',   url: 'projects/arvp-floaty-holder',  parent: 'arvp', tags: ['mechanical'] },
    { id: 'arvp-front-panel',    title: 'Front Panel',     url: 'projects/arvp-front-panel',    parent: 'arvp', tags: ['mechanical'] },
    { id: 'arvp-camera-mount',   title: 'Camera Mount',    url: 'projects/arvp-camera-mount',   parent: 'arvp', tags: ['mechanical'] },

    { id: 'rc-car',                  title: 'RC Car',          url: 'projects/rc-car',                  parent: 'work',   tags: ['mechanical'] },
    { id: 'rc-car-drivetrain',       title: 'Drivetrain',      url: 'projects/rc-car-drivetrain',       parent: 'rc-car', tags: ['mechanical'] },
    { id: 'rc-car-wheel-assemblies', title: 'Wheel Assemblies', url: 'projects/rc-car-wheel-assemblies', parent: 'rc-car', tags: ['mechanical'] },

    { id: 'zenon', title: 'Mechatronics Engineering Co-op', url: 'projects/zenon', parent: 'work', tags: ['mechanical', 'software'] },
    { id: 'zenon-chassis-fea',   title: 'Chassis Weight Reduction', url: 'projects/zenon-chassis-fea',   parent: 'zenon', tags: ['mechanical'] },
    { id: 'zenon-clamp-cooling', title: 'Turbine Clamp Cooling',    url: 'projects/zenon-clamp-cooling', parent: 'zenon', tags: ['mechanical'], links: ['zenon-chassis-fea'] },
    { id: 'zenon-vibration-fatigue', title: 'Vibration and Fatigue', url: 'projects/zenon-vibration-fatigue', parent: 'zenon', tags: ['mechanical'], links: ['zenon-chassis-fea', 'zenon-clamp-cooling'] },

    { id: 'rl-research', title: 'RL Research', url: 'projects/rl-research', parent: 'work', tags: ['research'] },

    { id: 'hackathons',                   title: 'Hackathons',        url: 'projects/hackathons',                   parent: 'work',       tags: ['mechanical', 'software', 'electrical'] },
    { id: 'ams-robot',                    title: 'AMS 2026 Robot',    url: 'projects/ams-robot',                    parent: 'hackathons', tags: ['mechanical', 'software', 'electrical'] },

    { id: 'side-projects', title: 'Side Projects', url: 'projects/side-projects', parent: 'work', tags: ['electrical', 'software'] },

    { id: 'tissue-engineering-research', title: 'Tissue Engineering', url: 'projects/tissue-engineering-research', parent: 'work', tags: ['research'] }
  ]
};
