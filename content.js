// Everything you can change without touching the drawing code.
// Empty strings and empty lists show a clear "not added yet" note on the site.
const SITE = {
  name: 'Prabesh Basnet',
  handle: 'dotnetdweeb',
  about: "I'm a full stack .NET/AI developer in Kathmandu, and I've written software for a living since 2018. I work for Nieto Technologies in Austin through Virtual Champs Global, and I'm studying for an MSc in Data Science and Computational Intelligence at Coventry University.",
  // The About sheet, opened from the photo on the desk.
  me: {
    photo: 'shots/prabesh.webp',
    title: 'Clumsy, lazy and somehow getting there',
    story: [
      "Hi, I'm Prabesh. I make my way through life the way I make my way through a dark room: slowly, with confidence, straight into the table.",
      "I grew up playing games, and computers were everything to me. Hence the career choice. It helps that I'm also lazy: I would rather spend six hours automating a job than ten minutes doing it. That has worked since 2018, so nobody has stopped me.",
      "Off the clock I'm a full-time audience. Movies, TV shows, anime, video games, and manhwas, which I'm an avid lover of. When I say 'one more episode' I mean the season. When I say 'last match' I mean nothing at all. Jokes aside, I have a deep affection for every show I've watched, and I believe they made me the person I am today.",
      "My favourite thing is spending time with my people. Add some food and something to watch, and I have no further requests. Chopper is invited too, obviously.",
    ],
    stats: [['Clumsiness', 97], ['Laziness', 92], ['Spending time with my people', 100], ['Going to bed on time', 6]],
  },
  linkedin: 'https://www.linkedin.com/in/prabeshbasnet/',
  instagram: 'https://www.instagram.com/prabesh.squarepants/',
  github: 'https://github.com/DotNetDweeb',
  facebook: 'https://www.facebook.com/Luffynokun/',       // full https:// address
  // Newest first, with the jobs at one company kept together. "what" can be left out. via = the company I was employed through.
  career: [
    { role: 'Full Stack Developer', at: 'Nieto Technologies, Austin', via: 'Virtual Champs Global (VCG)', when: 'Apr 2025 to now', what: 'Different internal projects, especially AI engineering. We started with .NET and Angular, and now we use React and Express.' },
    { role: 'Expert AI trainer', at: 'SME Careers', when: '2025 to now' },
    { role: 'AI training project', at: 'SME Careers', when: 'Oct 2026 to Nov 2026' },
    { role: 'AI trainer, coding', at: 'Invisible', when: '2024 to now', what: 'Part of the pilot for expert AI training with coding.' },
    { role: 'Freelance Software Developer', at: 'Upwork', when: 'Jul 2022 to now', what: "Two years with a US client on several VB.NET and ASP.NET projects, writing tests and working in an agile team. Other projects include work with DMVs and children's welfare." },
    { role: '.NET Software Engineer', at: 'Doohclick AB, Stockholm', via: 'Lunover Technologies Ltd, Thamel', when: 'Sep 2022 to Dec 2024', what: 'Architecture on the ABP Framework with a multi-tenant setup, plus domain-driven design, microservices and MassTransit.' },
    { role: 'Senior Full Stack .NET Engineer', at: 'Janata Technologies', when: 'Jul 2021 to Aug 2022', what: 'Team lead. C# on the server, Azure and AWS, React and JavaScript in front.' },
    { role: 'Mid Level .NET Developer', at: 'Janata Technologies', when: 'Jul 2020 to Jul 2021' },
    { role: 'Junior .NET Developer', at: 'Janata Technologies', when: 'Jul 2019 to Jul 2020', what: 'One of a team of five.' },
    { role: 'Cloud Worker', at: 'CloudFactory', when: 'Mar 2019 to Jul 2019' },
    { role: '.NET Intern', at: 'Policy Nepal', when: 'Nov 2018 to Feb 2019' },
  ],
  studies: [
    { role: 'MSc, Data Science and Computational Intelligence', at: 'Coventry University', when: 'Mar 2025 to Mar 2027' },
    { role: 'BSc, Computer Science', at: 'Patan Multiple Campus', when: '2015 to 2019' },
  ],
  skills: {
    'AI': ['AI engineering', 'AI agents', 'AI training', 'Claude', 'Python', 'Data science'],
    'Front end': ['JavaScript', 'React', 'React Native', 'Angular', 'AngularJS', 'jQuery', 'HTML5', 'CSS3', 'Bootstrap', 'Google Maps API'],
    'Back end': ['C#', '.NET', 'ASP.NET Core', 'REST APIs', 'Microservices', 'Domain-driven design', 'ABP', 'MassTransit', 'EF Core', 'Dapper', 'VB.NET', 'Express'],
    'Data and cloud': ['MongoDB', 'MySQL', 'Redis', 'Azure', 'AWS', 'S3', 'CloudFront', 'Lambda', 'Terraform', 'GitHub Actions'],
  },
  // shots: [{ src: 'shots/name.png', caption: '' }] shows up on the television. link can be left out, and so can links: [['Name', 'address']].
  // A project with no pictures can have a slate instead: words for the TV, with a caption under it.
  projects: [
    { name: 'Kaam Chalau', what: 'Everyday tools for Nepal in one place: Nepali calendar, date converter, salary tax, Nepali typing, Preeti to Unicode, gold prices, loan EMI, electricity bills and more. Free, in English and Nepali, and live now. Built with React and TypeScript on Cloudflare.', link: 'https://kaamchalau.com/',
      links: [['Date converter', 'https://kaamchalau.com/nepali-date-converter'], ['Salary tax', 'https://kaamchalau.com/salary-tax-calculator'], ['Nepali typing', 'https://kaamchalau.com/nepali-typing'], ['Preeti to Unicode', 'https://kaamchalau.com/preeti-to-unicode'], ['Gold price', 'https://kaamchalau.com/gold-silver-price-nepal'], ['Land converter', 'https://kaamchalau.com/nepal-land-converter']], shots: [
      { src: 'shots/kaamchalau-calendar.webp', caption: 'Any day, with its holiday, tithi and sunrise' },
      { src: 'shots/kaamchalau-tax.webp', caption: 'Salary tax for 2083/84, worked out as you type' },
      { src: 'shots/kaamchalau-typing.webp', caption: 'Type in English letters, get Nepali' },
      { src: 'shots/kaamchalau-land.webp', caption: 'Ropani, aana, bigha and kattha, whichever you know' },
      { src: 'shots/kaamchalau-phone.webp', caption: 'Made for phones first' },
    ] },
    { name: 'Dweeb Cues', what: 'The 3D snooker and pool game I built for the batcave, with Claude engineering and Three.js. Play the computer, or send a friend a link for an online multiplayer game. Free in the browser, with no download and no account. The online rooms run on Cloudflare.',
      links: [['Play snooker', 'snooker/index.html'], ['Play pool', 'pool/index.html']], shots: [
      { src: 'shots/games-snooker.webp', caption: 'Online multiplayer snooker, two friends at one table' },
      { src: 'shots/games-pool.webp', caption: '8 ball pool online with a friend' },
      { src: 'shots/games-invite.webp', caption: 'Send the link, and the game starts when they join' },
    ] },
    { name: 'Willowbrook', what: 'A pixel-art town that runs itself. AI residents walk, drive, work and gossip, with 18 laws, a court, emergency crews and weather.', shots: [
      { src: 'shots/willowbrook-town.webp', caption: 'The middle of town' },
      { src: 'shots/willowbrook-square.webp', caption: 'The town square at midday' },
      { src: 'shots/willowbrook-junction.webp', caption: 'Traffic lights, a busker and the park' },
      { src: 'shots/willowbrook-cafe.webp', caption: 'Inside the cafe' },
      { src: 'shots/willowbrook-fire.webp', caption: 'Kitchen fire. The bus goes round the engine' },
      { src: 'shots/willowbrook-court.webp', caption: 'All rise. Case number 107' },
      { src: 'shots/willowbrook-rain.webp', caption: 'Rain, so everybody finds an umbrella' },
      { src: 'shots/willowbrook-pier.webp', caption: 'Down at the pier' },
      { src: 'shots/willowbrook-controls.webp', caption: 'The City tab: weather, laws and trouble on demand' },
    ] },
    { name: 'Nieto', what: "I'm currently working on different internal projects for Nieto, especially AI engineering. We started with .NET and Angular, and now we use React, Express and whatever works well with AI.", slate: ['AI engineering', 'React, Express', '.NET, Angular'], caption: 'In progress now' },
    { name: 'ABP Framework', what: 'Architecture work on the ABP Framework during my two years at Doohclick, with a setup for multiple tenants.', slate: ['Architecture', 'Multi-tenant', 'ABP Framework'], caption: 'At Doohclick, Sep 2022 to Dec 2024' },
    { name: 'MoveRide', what: "The REST API behind Nepal's ride sharing platform. ASP.NET Core 6, with a React Native app in front.", shots: [
      { src: 'shots/moveride-app.webp', caption: 'Recreated mockup: booking a ride, then watching it arrive' },
      { src: 'shots/moveride-api.webp', caption: 'Recreated mockup: the API behind it' },
    ] },
    { name: 'MoveRide web client', what: 'Sign up and request rides from the browser. ASP.NET Core, Google Maps API and Redis.', shots: [
      { src: 'shots/moveride-web.webp', caption: 'Recreated mockup: requesting a car from the browser' },
      { src: 'shots/moveride-signup.webp', caption: 'Recreated mockup: signing up' },
    ] },
    { name: 'MoveRide admin', what: 'The tool that runs MoveRide. ASP.NET Core, MongoDB, MySQL, EF Core and Dapper.', shots: [
      { src: 'shots/moveride-admin.webp', caption: 'Recreated mockup: the day at a glance' },
      { src: 'shots/moveride-drivers.webp', caption: 'Recreated mockup: the driver list' },
    ] },
    { name: 'LOB Meditation CMS', what: 'Manages the content for a meditation app. ASP.NET Core and MongoDB.', shots: [
      { src: 'shots/lob-library.webp', caption: 'Recreated mockup: the session library' },
      { src: 'shots/lob-editor.webp', caption: 'Recreated mockup: editing a session' },
    ] },
    { name: 'ML Ninja', what: 'The new Learning Ninja: machine learning, data science, AWS and Terraform explained in plain English, with search. React in front, Node.js on AWS Lambda behind.', link: 'https://github.com/prabeshbasnet2/MLNinja', shots: [
      { src: 'shots/mlninja-card.webp', caption: 'Open a card for the full story, light or dark' },
      { src: 'shots/mlninja-concepts.webp', caption: 'Machine learning terms, one card each' },
      { src: 'shots/mlninja-aws.webp', caption: 'AWS, piece by piece' },
      { src: 'shots/mlninja-datascience.webp', caption: 'Data science in phases' },
      { src: 'shots/mlninja-terraform.webp', caption: 'Terraform, from nothing to deployed' },
    ] },
    { name: 'TaskNinja', what: 'A small to-do list that keeps your tasks in the browser and installs like an app. React.', link: 'https://prabeshbasnet2.github.io/TaskNinja/', shots: [
      { src: 'shots/taskninja-list.webp', caption: 'One down, two to go' },
      { src: 'shots/taskninja-empty.webp', caption: 'A clean slate' },
    ] },
  ],
  shelf: { manga: ['ONE PIECE', 'NARUTO', 'BLEACH', 'HAIKYUU'], comics: ['BATMAN', 'CAP AMERICA', 'SPIDER-MAN', 'FLASH'], books: ['POTTER', 'LOTR'] },
  manhwas: ['Solo Leveling', 'Tower of God', 'The Greatest Estate Developer', "Ranker's Return"],  // the first four get a spine on the desk
};

// r = [x, y, width, height] on the desk. act = the label of the thing it does. from = what it is a reference to.
// The Portfolio group comes first: visitors walk through it in this order before the rest of the room opens up.
const GROUPS = { Portfolio: '#b82c29', Office: '#8a4b26', Games: '#2d6d8f', 'Anime and manhwa': '#b8591a', Heroes: '#2f4f94', 'Books and films': '#3d6b42', 'TV and music': '#7a4573' };
const STOPS = [
  { id: 'me', g: 'Portfolio', name: 'Prabesh Basnet', r: [64, 238, 42, 47], text: 'about', act: 'More about me' },
  { id: 'papers', g: 'Portfolio', name: 'Career', r: [505, 256, 60, 31], text: 'career', act: 'Open the career file' },
  { id: 'tv', g: 'Portfolio', name: 'Projects', r: [274, -78, 60, 62], text: 'projects', act: 'See them on the TV' },
  { id: 'keys', g: 'Portfolio', name: 'Skills', r: [250, 249, 156, 36], text: 'skills', act: 'See every skill' },
  { id: 'pc', g: 'Portfolio', name: 'Get in touch', r: [234, 108, 172, 108], text: 'links', act: 'Use the PC' },

  { id: 'plaque', g: 'Office', name: 'Name plaque', r: [130, 260, 114, 25], text: 'Prabesh Basnet, also known as dotnetdweeb. Solid brass, or at least the right colour.', act: 'Polish it' },
  { id: 'dog', g: 'Office', name: 'Chopper', r: [262, 336, 116, 66], text: 'Japanese Spitz, ten years old, head of security. The desk is his. He lets me use the top half.', act: 'Good boy' },
  { id: 'lamp', g: 'Office', name: 'Desk lamp', r: [182, 144, 56, 102], text: 'The only thing here with an off switch.', act: 'Click' },
  { id: 'mug', g: 'Office', name: 'The mug', r: [104, 226, 30, 38], text: 'C#. Contains coffee, which is then turned into C#.', act: 'Have a sip' },
  { id: 'duck', g: 'Office', name: 'Rubber duck', r: [368, 90, 26, 19], text: 'Senior reviewer. Has listened to every bug in this house.', act: 'Explain the bug' },
  { id: 'clock', g: 'Office', name: 'Wall clock', r: [325, 37, 31, 31], text: 'Set to Kathmandu, fifteen minutes away from everybody else.', act: 'Wind it' },
  { id: 'phones', g: 'Office', name: 'Headphones', r: [408, 203, 42, 46], text: 'On means busy. Off also means busy.', act: 'Next tune' },
  { id: 'drawers', g: 'Office', name: 'The drawers', r: [4, 295, 196, 84], text: 'bin and obj. If nothing works, empty both and try again.', act: 'Open one' },

  { id: 'champ', g: 'Games', name: 'Team Strawhats, GenSan 2026', from: 'the VCG Sportsfest 2026', r: [-58, -240, 206, 134], text: 'Me lifting the Dota 2 trophy with Team Strawhats, my office team, at the VCG Sportsfest 2026 in GenSan, Philippines. My shirt hangs beside it: number 56, Kaizoku Ou, which means King of the Pirates.', act: 'Lift it again', mine: true },
  { id: 'kiss', g: 'Games', name: 'Messi, Lusail 2022', from: 'the World Cup final', r: [525, -240, 206, 134], text: '18 December 2022. Argentina 3, France 3, then penalties, then this. The number 10 shirt hangs right beside it. I recreated the picture in pixels from a photo of that night.', act: 'Celebrate' },
  { id: 'aegis', g: 'Games', name: 'Aegis of Champions', from: 'Dota 2', r: [348, -76, 58, 60], text: 'The trophy from The International. The one Team Strawhats really won is on the wall above.', act: 'Claim it' },
  { id: 'rug', g: 'Games', name: 'The Dota 2 rug', from: 'Dota 2', r: [130, 398, 380, 48], text: 'Radiant on the left, Dire on the right, a river in between. Chopper has never once stayed in his lane.', act: 'Send the creeps' },
  { id: 'console', g: 'Games', name: 'PS5', from: 'PlayStation', r: [136, 164, 44, 86], text: 'Lives beside the lamp, taller than most of the furniture. The controller never makes it back to the dock.', act: 'Switch it on' },
  { id: 'pad', g: 'Games', name: 'DualSense', from: 'PlayStation', r: [441, 257, 52, 28], text: 'Player one. Player two gets the one with the drift.', act: 'Press start' },
  { id: 'handheld', g: 'Games', name: 'Switch', from: 'Nintendo', r: [604, 262, 60, 26], text: 'For when somebody else has the TV.', act: 'Play' },
  { id: 'tower', g: 'Games', name: 'The gaming rig', r: [494, 126, 70, 128], text: 'Runs everything on high. Mostly runs a browser with ninety tabs.', act: 'Change the lights' },

  { id: 'dancer', g: 'Heroes', name: 'The wind dancer', r: [408, -76, 52, 60], text: 'Stands on a cloud, on one foot, and has never asked for a chair. Every draught in this room is her fault. My own original, and a nod to Avatar: The Last Airbender.', act: 'Raise the wind' },
  { id: 'disc', g: 'Heroes', name: "Captain America's shield", from: 'Marvel', r: [273, -236, 126, 126], text: 'Vibranium, with a star in the middle. Steve Rogers throws it and it always comes back, whatever physics says.', act: 'Throw it' },
  { id: 'window', g: 'Heroes', name: 'The Bat-Signal', from: 'Batman', r: [20, 24, 132, 128], text: 'Kathmandu, with the light on. Somewhere Commissioner Gordon is standing on a roof, checking his watch.', act: 'Call the bats' },
  { id: 'batman', g: 'Heroes', name: 'Batman', from: 'DC Comics', r: [157, 33, 43, 54], text: 'Bruce Wayne after hours. No powers, just money, training and a cave. The favourite, and he knows it.', act: 'Blink' },
  { id: 'hammer', g: 'Heroes', name: 'Mjolnir', from: 'Thor', r: [201, 45, 36, 42], text: "Thor's hammer. Only somebody worthy can pick it up. Go on, then.", act: 'Try to lift it' },
  { id: 'flash', g: 'Heroes', name: 'The Flash', from: 'DC Comics', r: [243, 49, 36, 38], text: 'Barry Allen, the fastest man alive, and still late for everything.', act: 'Run' },
  { id: 'spidey', g: 'Heroes', name: 'Spider-Man', from: 'Marvel', r: [435, 92, 35, 50], text: 'Peter Parker of Queens, hanging around under the shelf. Rent is due on Friday.', act: 'Climb' },
  { id: 'cape', g: 'Heroes', name: "Superman's cape", from: 'DC Comics', r: [-65, 38, 46, 96], text: 'Clark Kent left it on the hook. He said he would only be a second, and he usually means it.', act: 'Give it some wind' },
  { id: 'comics', g: 'Heroes', name: 'Comics box', r: [281, 51, 38, 36], text: 'Bagged, boarded and in an order only one person understands.', act: 'Open the box' },

  { id: 'manhwa', g: 'Anime and manhwa', name: 'The manhwa stack', r: [16, 160, 86, 98], text: 'manhwa', act: 'Next chapter' },
  { id: 'hat', g: 'Anime and manhwa', name: "Luffy's straw hat", from: 'One Piece', r: [363, 56, 46, 32], text: 'Roger wore it, Shanks passed it on, and Luffy has to give it back once he is a great pirate.', act: 'Throw it up' },
  { id: 'ship', g: 'Anime and manhwa', name: 'Going Merry', from: 'One Piece', r: [464, -90, 66, 72], text: "The first real ship the Straw Hats had, a present from Kaya. Sheep on the bow, straw hat on the sail. We do not talk about how it ends.", act: 'Set sail' },
  { id: 'poster', g: 'Anime and manhwa', name: 'Wanted poster', from: 'One Piece', r: [158, 94, 34, 48], text: 'Bounty: 40,400. Crime: deployed on a Friday.', act: 'Raise the bounty' },
  { id: 'band', g: 'Anime and manhwa', name: 'Hidden Leaf headband', from: 'Naruto', r: [407, 58, 40, 30], text: 'The Konoha one, like the one Iruka tied on Naruto. You have to earn it. Merging to main does not count.', act: 'Leaf village' },
  { id: 'mask', g: 'Anime and manhwa', name: "Ichigo's Hollow mask", from: 'Bleach', r: [444, 43, 30, 44], text: 'Ichigo puts it on when things get serious. Here it only comes out for code review.', act: 'Look it in the eye' },
  { id: 'ball', g: 'Anime and manhwa', name: 'Match ball', from: 'Haikyuu!!', r: [472, 60, 27, 28], text: 'The rally is only over when it touches the floor.', act: 'Receive' },
  { id: 'jersey', g: 'Anime and manhwa', name: "Hinata's number 10", from: 'Haikyuu!!', r: [574, 102, 52, 58], text: 'Karasuno black and orange. For anyone who was told they were too short for the job.', act: 'Jump' },

  { id: 'spines', g: 'Books and films', name: 'The favourites shelf', r: [174, -68, 94, 52], text: 'Manga in volume order: One Piece, Naruto, Bleach, Haikyuu. Then Batman, Captain America, Spider-Man and The Flash. Then Harry Potter and The Lord of the Rings.', act: 'Run a finger along' },
  { id: 'potter', g: 'Books and films', name: 'Hogwarts homework', from: 'Harry Potter', r: [566, 208, 66, 58], text: "Harry's glasses, a wand, a Gryffindor scarf and seven years of homework. There is a Golden Snitch loose in this room. Catch it.", act: 'Lumos' },
  { id: 'ring', g: 'Books and films', name: 'The One Ring', from: 'The Lord of the Rings', r: [462, 220, 24, 31], text: 'One Ring to rule them all. Please do not put it on, he always notices.', act: 'Hold it to the light' },
  { id: 'sword', g: 'Books and films', name: 'Sting', from: 'The Lord of the Rings', r: [520, 85, 102, 20], text: "Bilbo's blade, then Frodo's. Glows blue when Orcs are close. Also reacts to calendar invites.", act: 'Any Orcs?' },
  { id: 'map', g: 'Books and films', name: 'The road to Mordor', from: 'The Lord of the Rings', r: [518, 16, 106, 70], text: 'From the Shire to Mount Doom on foot. One does not simply take the bus.', act: 'Start walking' },

  { id: 'tapes', g: 'TV and music', name: 'After-school covers', r: [-49, -86, 152, 68], text: 'Batman: The Animated Series, Justice League, the Teenage Mutant Ninja Turtles, Ben 10, Phineas and Ferb, Power Rangers Dino Thunder and Ninja Storm, Inspector Gadget and Eon Kid.', act: 'Press play' },
  { id: 'sitcoms', g: 'TV and music', name: 'The sitcom shelf', r: [555, -86, 152, 68], text: "Friends, The Big Bang Theory, How I Met Your Mother, The Office, Parks and Recreation, It's Always Sunny in Philadelphia, Modern Family and The Middle. Yes, all of them. Yes, again.", act: 'Roll the laughter' },
  { id: 'radio', g: 'TV and music', name: 'The radio', r: [108, -70, 58, 54], text: 'Original tunes in the spirit of Saturday morning.', act: 'Next tune' },
];
