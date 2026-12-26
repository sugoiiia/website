/* ─────────────────────────────────────────
   vault.js: the map of the site.
   Drives the sidebar file tree, the graph view, and linked notes.

   Adding a page:
     1. add an entry below (id must match the page's <body data-note="...">)
     2. parent = the folder it lives under in the sidebar (or null)
     3. tags   = which tag nodes it connects to in the graph
     4. links  = any extra notes it should connect to
   ───────────────────────────────────────── */

window.VAULT = {
  profile: {
    name: 'Aahil Ansari',
    sub: 'mech eng · ualberta',
    photo: 'headshot/IMG_7820_edited_1.JPG',
    socials: [
      { label: 'email',    href: 'mailto:aahil2@ualberta.ca' },
      { label: 'github',   href: 'https://github.com/sugoiiia' },
      { label: 'linkedin', href: 'https://www.linkedin.com/in/aahil-ansari-477451265/' }
    ]
  },

  tags: ['mechanical', 'electrical', 'software', 'research', 'personal'],

  notes: [
    { id: 'about',       title: 'About',       url: 'about.html',       parent: null, tags: [], links: ['now', 'work', 'photography', 'piano', 'rl-research', 'tissue-engineering-research'] },
    { id: 'now',         title: 'Now',         url: 'now.html',         parent: null, tags: ['personal'], links: ['arvp', 'paper-segmentation', 'rc-car', 'hackathons'] },
    { id: 'work',        title: 'Work',        url: 'work.html',        parent: null, tags: [] },
    { id: 'photography', title: 'Photography', url: 'photography.html', parent: null, tags: ['personal'] },
    { id: 'photos-hawaii',  title: 'Hawaii',            url: 'photography.html#hawaii',            parent: 'photography', tags: [] },
    { id: 'photos-umrah',   title: 'Umrah',             url: 'photography.html#umrah',             parent: 'photography', tags: [] },
    { id: 'photos-toronto', title: 'Toronto Auto Show', url: 'photography.html#toronto-auto-show', parent: 'photography', tags: [] },
    { id: 'publications',       title: 'Publications',            url: 'publications.html',            parent: null, tags: ['research'], links: ['about'] },
    { id: 'paper-segmentation', title: 'Mask Reliability',        url: 'papers/mask-reliability.html', parent: 'publications', tags: ['research', 'software'] },
    { id: 'paper-ocr',          title: 'Oxygen Phases',           url: 'papers/ocr-phases.html',       parent: 'publications', tags: ['research'], links: ['tissue-engineering-research'] },
    { id: 'paper-cd36',         title: 'CD36 & Microgravity',     url: 'papers/cd36-microgravity.html', parent: 'publications', tags: ['research'], links: ['tissue-engineering-research'] },
    { id: 'things-that-broke', title: 'Things That Broke', url: 'things-that-broke.html', parent: null, tags: ['personal'],
      links: ['aero-static-testing-jig', 'arvp-claw-retractor', 'arvp', 'rc-car-drivetrain', 'rc-car-wheel-assemblies', 'ams-robot', 'aero-labview-motor-control'] },
    { id: 'piano',       title: 'Piano',       url: 'piano.html',       parent: null, tags: ['personal'] },
    { id: 'uses',        title: 'Uses',        url: 'uses.html',        parent: null, tags: ['personal'],
      links: ['photography', 'zenon', 'aero-misc-design', 'rc-car', 'aero-labview-motor-control', 'rl-research', 'ams-robot', 'aero-static-testing-jig', 'arvp-front-panel'] },

    { id: 'aerospace-research',          title: 'Aerospace Research', url: 'projects/aerospace-research.html',          parent: 'work', tags: ['mechanical', 'electrical', 'software'] },
    { id: 'aero-labview-motor-control',  title: 'LabVIEW Motor Control', url: 'projects/aero-labview-motor-control.html', parent: 'aerospace-research', tags: ['software', 'electrical'] },
    { id: 'aero-static-testing-jig',     title: 'Static Testing Jig',  url: 'projects/aero-static-testing-jig.html',    parent: 'aerospace-research', tags: ['mechanical', 'electrical'] },
    { id: 'aero-dynamic-testing-jig',    title: 'Dynamic Testing Jig', url: 'projects/aero-dynamic-testing-jig.html',   parent: 'aerospace-research', tags: ['mechanical', 'software'] },
    { id: 'aero-misc-design',            title: 'Other Lab Work', url: 'projects/aero-misc-design.html',          parent: 'aerospace-research', tags: ['mechanical', 'electrical', 'software'] },

    { id: 'arvp',                title: 'ARVP',            url: 'projects/arvp.html',                parent: 'work', tags: ['mechanical', 'electrical'] },
    { id: 'arvp-claw-retractor', title: 'Claw Retractor',  url: 'projects/arvp-claw-retractor.html', parent: 'arvp', tags: ['mechanical'] },
    { id: 'arvp-battery-pod',    title: 'Battery Pod',     url: 'projects/arvp-battery-pod.html',    parent: 'arvp', tags: ['mechanical', 'electrical'] },
    { id: 'arvp-floaty-holder',  title: 'Floaty Holder',   url: 'projects/arvp-floaty-holder.html',  parent: 'arvp', tags: ['mechanical'] },
    { id: 'arvp-front-panel',    title: 'Front Panel',     url: 'projects/arvp-front-panel.html',    parent: 'arvp', tags: ['mechanical'] },
    { id: 'arvp-camera-mount',   title: 'Camera Mount',    url: 'projects/arvp-camera-mount.html',   parent: 'arvp', tags: ['mechanical'] },

    { id: 'rc-car',                  title: 'RC Car',          url: 'projects/rc-car.html',                  parent: 'work',   tags: ['mechanical'] },
    { id: 'rc-car-drivetrain',       title: 'Drivetrain',      url: 'projects/rc-car-drivetrain.html',       parent: 'rc-car', tags: ['mechanical'] },
    { id: 'rc-car-wheel-assemblies', title: 'Wheel Assemblies', url: 'projects/rc-car-wheel-assemblies.html', parent: 'rc-car', tags: ['mechanical'] },

    { id: 'zenon', title: 'Zenon Aerogenesis', url: 'projects/zenon.html', parent: 'work', tags: ['mechanical', 'software'] },

    { id: 'rl-research', title: 'RL Research', url: 'projects/rl-research.html', parent: 'work', tags: ['research'] },

    { id: 'hackathons',                   title: 'Hackathons',        url: 'projects/hackathons.html',                   parent: 'work',       tags: ['mechanical', 'software', 'electrical'] },
    { id: 'ams-robot',                    title: 'AMS 2026 Robot',    url: 'projects/ams-robot.html',                    parent: 'hackathons', tags: ['mechanical', 'software', 'electrical'] },

    { id: 'side-projects', title: 'Side Projects', url: 'projects/side-projects.html', parent: 'work', tags: ['electrical', 'software'] },

    { id: 'tissue-engineering-research', title: 'Tissue Engineering', url: 'projects/tissue-engineering-research.html', parent: 'work', tags: ['research'] }
  ]
};
