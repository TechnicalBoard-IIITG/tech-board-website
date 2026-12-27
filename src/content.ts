const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const homePath = base + '/'
export const clubPath = (id: string) => `${base}/${id}`

export const clubs = [
  {
    id: 'programming',
    name: 'Programming Club',
    short: 'Programming',
    description: 'Competitive programming and software development, at any skill level. Runs contests, workshops and team projects, and enters ICPC and national hackathons.',
    links: [['Programming Club page', 'https://www.iiitg.ac.in/programming-club.html']],
    art: `#include <bits/stdc++.h>
int main() {
  int t; cin >> t;
  while (t--) solve();
}

$ g++ a.cpp && ./a.out < in
Accepted`,
  },
  {
    id: 'mavericks',
    name: 'Mavericks, the Machine Learning Society',
    short: 'Mavericks',
    description: 'Learn machine learning by doing it, with hands-on workshops, ML competitions and guest lectures on where models get used in the real world.',
    links: [['Mavericks page', 'https://www.iiitg.ac.in/mavericks-the-machine-learning-society.html']],
    art: `loss
 | *
 |  *
 |   *
 |    **
 |      ***
 |         *********
 +-------------------- epoch`,
  },
  {
    id: 'technocrats',
    name: 'Technocrats',
    short: 'Technocrats',
    description: 'The robotics and emerging tech club. Members prototype and compete in robotics, blockchain and the Internet of Things, with an eye on social impact.',
    links: [
      ['Technocrats page', 'https://www.iiitg.ac.in/techno-crats.html'],
      ['Instagram and WhatsApp', 'https://linktr.ee/technocrats.iiitg'],
    ],
    art: `       |
    .--+--.
    | o o |
    '--+--'
  .----+----.
 =|  [###]  |=
  '-+-----+-'
   (_)   (_)`,
  },
  {
    id: 'gdg',
    name: 'GDG on Campus',
    short: 'GDG on Campus',
    description: 'Formerly the Google Developer Student Club. An independent student chapter for hands-on sessions with Google technologies, hackathons and talks from industry.',
    links: [['GDG chapter page', 'https://gdg.community.dev/gdg-on-campus-indian-institute-of-information-technology-guwahati-india/']],
    art: String.raw`*   merge: ship it
|\
| * fix: works on my machine
| * feat: first pull request
|/
* docs: hello, open source
|
* init`,
  },
]

export const boards = {
  technical: clubs.map(club => club.short),
  cultural: ['Dance', 'Drama', 'Fine Arts', 'Literary', 'Movie', 'Music', 'Photography', 'Quiz', 'Reading'],
  sports: ['Indoor Sports', 'Outdoor Sports', 'Marketing & Design'],
  welfare: ['Eco & Outreach', 'Girls’ Empowerment', 'Health'],
}

export const events = [
  ['Oct 2026', 'From Boot to Shell', 'GDG on Campus'],
  ['May 2026', 'Google Cloud Quiz and Skill Showdown', 'GDG on Campus'],
  ['Jan 2026', 'TechSprint Hackathon: Final Pitching Showdown', 'GDG on Campus'],
  ['Jan 2026', 'Mastering GitHub Basics: hands-on workshop', 'GDG on Campus'],
]

export const festival = 'The annual technical festival of IIIT Guwahati, run by the Technical Board every Monsoon Semester.'
export const email = 'gymkhana@iiitg.ac.in'
export const pending = 'To be announced'
