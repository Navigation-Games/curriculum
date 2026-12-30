export interface MaterialInfo {
  name: string;
  description: string;
  whereToGet: string;
  alternatives: string;
  usedIn: string;
  learningConnection: string;
  kit?: boolean;
}

const materialEntries: MaterialInfo[] = [
  {
    name: 'Checkpoint markers',
    description: 'Cones, flags, or streamers placed in the field to mark checkpoint locations.',
    whereToGet: 'Sports equipment suppliers, dollar stores (small cones), or DIY with garden stakes and flagging tape',
    alternatives: 'Plastic cups, laminated cards on stakes, chalk marks on pavement',
    usedIn: 'Animal-O, Geometric-O, Score-O, Map Walk',
    learningConnection: 'Checkpoints are the concrete targets students navigate to. Visible, consistent markers reduce confusion and let students focus on navigation rather than searching.',
  },
  {
    name: 'Clue sheets',
    description: 'Printed sheets showing the order to visit checkpoints and the checkpoint descriptions used to confirm each one. In Animal-O, clue sheets show animal pictures.',
    whereToGet: 'Print from curriculum templates',
    alternatives: 'Hand-drawn sheets, laminated reusable sheets with dry-erase markers',
    usedIn: 'Animal-O, Geometric-O',
    learningConnection: 'Clue sheets introduce sequential navigation. Following a fixed order builds the discipline of confirming each checkpoint before moving on. The checkpoint descriptions on the clue sheet teach students to verify they are at the correct location.',
    kit: true,
  },
  {
    name: 'Cones',
    description: 'Plastic sport cones used to mark boundaries, checkpoints, or landmarks.',
    whereToGet: 'PE equipment closet, sports suppliers',
    alternatives: 'Chalk lines, natural landmarks (trees, fence posts), tape on gym floor',
    usedIn: 'Boundary Run, Gathering, Animal-O, Geometric-O, Basketball-O',
    learningConnection: 'Cones define the physical space. Colored cones as landmarks help students orient maps by matching cone colors to map markings.',
  },
  {
    name: 'Colored landmark cones',
    description: 'Four distinctly colored cones (red, blue, green, yellow) placed at corners or edges of the play area.',
    whereToGet: 'Use colored sport cones, or wrap standard cones with colored tape',
    alternatives: 'Colored buckets, painted rocks, colored flags',
    usedIn: 'Geometric-O, Find the Cone',
    learningConnection: 'Landmark cones are the bridge between map and terrain. Students match colored dots on their map to colored cones in the field.',
    kit: true,
  },
  {
    name: 'Geometric-O maps',
    description: 'Simple pattern maps showing checkpoint positions relative to colored landmark cones.',
    whereToGet: 'Print from curriculum templates, or draw on index cards',
    alternatives: 'Hand-drawn maps on whiteboards, then photographed and printed',
    usedIn: 'Geometric-O, Find the Cone',
    learningConnection: 'Pattern maps strip away symbol complexity and focus on spatial relationships.',
    kit: true,
  },
  {
    name: 'Map legend',
    description: 'A key showing what each symbol on the map means.',
    whereToGet: 'Copy the legend from your orienteering map, or draw one on poster paper',
    alternatives: 'A handout with only the symbols on your map',
    usedIn: 'Symbol Relay, Symbol-O',
    learningConnection: 'The legend lets students look up a symbol and connect it to a real feature.',
  },
  {
    name: 'Symbol relay cards',
    description: 'Matching cards, one with a map symbol and one with its name. Each team needs a set.',
    whereToGet: 'Print them from the Symbol Relay activity page and cut them apart',
    alternatives: 'Index cards with symbols drawn in marker',
    usedIn: 'Symbol Relay',
    learningConnection: 'Matching a symbol to its name builds the map vocabulary students use on every course.',
  },
  {
    name: 'All-checkpoints map',
    description: 'A single map showing the correct locations of all checkpoints.',
    whereToGet: 'Create during setup by marking checkpoint locations on a blank map',
    alternatives: 'A photo of the setup, a sketch on a whiteboard',
    usedIn: 'Geometric-O, Score-O, Map Walk',
    learningConnection: 'The all-checkpoints map is the "answer key." It lets the leader verify setup accuracy and gives students a reference for self-checking.',
  },
  {
    name: 'Orienteering maps',
    description: 'Detailed maps showing terrain features using standard orienteering symbols and colors.',
    whereToGet: 'Commission from a local orienteering club mapper, or create with OpenOrienteeringMap (free online tool)',
    alternatives: 'Simplified hand-drawn maps for early lessons; aerial photo printouts with features labeled',
    usedIn: 'Map Walk, Score-O, Point-to-Point',
    learningConnection: 'Real orienteering maps are the end goal. Students progress from pattern maps (Geometric-O) to orienteering maps (Map Walk, Score-O).',
  },
  {
    name: 'Scorecards and pencils',
    description: 'Cards where students record which checkpoints they visited during Score-O.',
    whereToGet: 'Print from curriculum templates, or use index cards',
    alternatives: 'Small clipboards with blank paper, checkpoint stamp/hole punch systems',
    usedIn: 'Score-O, Poker-O, Poison-O',
    learningConnection: 'Scorecards add accountability. Students must record evidence of each visit, which reinforces careful navigation over rushed movement.',
    kit: true,
  },
  {
    name: 'Whistle or gathering signal',
    description: 'A whistle, raised hand, flag, or other signal used to call students back.',
    whereToGet: 'PE equipment, outdoor stores',
    alternatives: 'Air horn, raised flag, countdown call, hand signals',
    usedIn: 'Gathering, all activities (for transitions)',
    learningConnection: 'The gathering signal trains divided attention. Students must stay aware of the signal while focused on their navigation task.',
  },
  {
    name: 'Small whiteboard and markers',
    description: 'A small portable whiteboard used for the Geometric-O map introduction. The leader draws the checkpoint layout (with deliberate errors) while students watch and help fix orientation.',
    whereToGet: 'Classroom supplies, dollar stores',
    alternatives: 'Paper on a clipboard, large index card',
    usedIn: 'Geometric-O',
    learningConnection: 'The whiteboard introduction is where students first see a map being created. Drawing it live makes the connection between space and map concrete.',
  },
  {
    name: 'Results whiteboard',
    description: 'A large whiteboard on an easel (or paper on a clipboard) placed near start/finish for students to record their times and track which courses they have completed.',
    whereToGet: 'Classroom supplies, portable easel whiteboards from office supply stores',
    alternatives: 'Large paper pad on an easel, paper on a clipboard, poster board',
    usedIn: 'Animal-O, Geometric-O, Score-O',
    learningConnection: 'Visible time tracking is highly motivating. Students can see which courses they still need to do and compare times, which encourages repeat attempts and self-improvement.',
  },
  {
    name: 'Flags or pinnies',
    description: 'Colored cloth flags or mesh vests used for team identification.',
    whereToGet: 'PE equipment closet',
    alternatives: 'Bandanas, colored wristbands, different colored cones per team',
    usedIn: 'Capture the Flag, relay activities',
    learningConnection: 'Team identification supports territory and boundary concepts.',
  },
  {
    name: 'Animal pictures',
    description: 'Laminated pictures of animals attached to checkpoint cones.',
    whereToGet: 'Print and laminate from curriculum templates',
    alternatives: 'Stickers on cones, hand-drawn pictures, numbered cards (for older students)',
    usedIn: 'Animal-O, Explore & Find',
    learningConnection: 'Animal pictures make checkpoint confirmation concrete and fun. Checking "is this the right animal?" is the foundation of control confirmation.',
    kit: true,
  },
  {
    name: 'Basketball court maps',
    description: 'Maps of a basketball court showing line markings, used for indoor orienteering.',
    whereToGet: 'Print from curriculum templates',
    alternatives: 'Hand-drawn maps of the gym floor',
    usedIn: 'Basketball-O, Pacman-O, Find the Cone',
    learningConnection: 'The basketball court\'s painted lines serve as built-in landmarks for indoor map reading.',
    kit: true,
  },
  {
    name: 'Start/finish markers',
    description: 'Markers placed to indicate the start and finish of a course.',
    whereToGet: 'Use cones, flags, or tape',
    alternatives: 'Chalk marks, natural features',
    usedIn: 'Animal-O, Score-O, Point-to-Point',
    learningConnection: 'Clear start and finish points help students understand the structure of a course.',
  },
  {
    name: 'Clothespins',
    description: 'Wooden or plastic clothespins used as checkpoint confirmation. Students clip a clothespin from each checkpoint onto their clue sheet or string.',
    whereToGet: 'Dollar stores, craft supply stores',
    alternatives: 'Hole punches, stamp markers, stickers',
    usedIn: 'Clothespin Hunt',
    learningConnection: 'Clothespins provide a tangible confirmation method. Collecting one at each checkpoint gives students physical proof of their visit.',
    kit: true,
  },
  {
    name: 'Index cards',
    description: 'Blank cards used for drawing maps, making scorecards, or writing checkpoint descriptions.',
    whereToGet: 'Office supply stores, dollar stores',
    alternatives: 'Cut paper, sticky notes',
    usedIn: 'Geometric-O, Score-O',
    learningConnection: 'Index cards are a versatile tool for quick map sketches and student-created materials.',
    kit: true,
  },
  {
    name: 'Pencils',
    description: 'Standard pencils for recording scores, marking maps, or writing descriptions.',
    whereToGet: 'Classroom supplies',
    alternatives: 'Pens, crayons',
    usedIn: 'Score-O, Geometric-O',
    learningConnection: 'Writing tools let students record their navigation decisions and results.',
    kit: true,
  },
  {
    name: 'Flagging tape',
    description: 'Brightly colored plastic tape tied to stakes or branches to mark checkpoint locations or boundaries.',
    whereToGet: 'Hardware stores, forestry supply',
    alternatives: 'Ribbons, surveyor flags, bright fabric strips',
    usedIn: 'Animal-O, Geometric-O, Score-O',
    learningConnection: 'Flagging tape makes checkpoints visible from a distance, helping students confirm they are heading the right direction.',
    kit: true,
  },
  {
    name: 'Obstacle-building equipment',
    description: 'Gym mats, tables, chairs, jump ropes, or other equipment on hand, used to build walls, rivers, and other obstacles indoors.',
    whereToGet: 'PE equipment closet, gym storage, classroom furniture',
    alternatives: 'Cardboard boxes, hula hoops, exercise mats, painter\'s tape lines on the floor',
    usedIn: 'Build the World',
    learningConnection: 'Building the obstacles first, before mapping them, reverses the usual order of orienteering and makes the map-to-world connection concrete.',
  },
  {
    name: 'Black marker',
    description: 'A permanent marker for labeling checkpoint codes, writing on cones, or marking maps.',
    whereToGet: 'Office supply stores',
    alternatives: 'Any dark-colored permanent marker',
    usedIn: 'Setup for all checkpoint-based activities',
    learningConnection: 'Clear labeling is essential for checkpoint identification. Students need to read codes to confirm the correct checkpoint.',
    kit: true,
  },
  {
    name: 'Electronic timing equipment',
    description: 'A SPORTident school kit: SI boxes for the checkpoints and for Clear, Start and Finish, SI cards for the students, and a mini reader that plugs into a Windows computer running EasyGecNG. Optional for every lesson.',
    whereToGet: 'SPORTident USA (sportident.us); see Equipment for Electronic Timing for the full list, including cones and cone toppers',
    alternatives: 'Animal pictures, letter codes, stickers or pin punches at each checkpoint, plus a stopwatch',
    usedIn: 'Animal-O, Geometric-O, Point-to-Point, and any course activity',
    learningConnection: 'The beep and the instant smiley or sad face tell students right away whether they did the course correctly, and free the teacher from checking results to focus on teaching.',
  },
];

const keywordMap: Record<string, string> = {
  'electronic timing': 'Electronic timing equipment',
  'symbol card': 'Symbol relay cards',
  'text card': 'Symbol relay cards',
  legend: 'Map legend',
  sportident: 'Electronic timing equipment',
  checkpoint: 'Checkpoint markers',
  clue: 'Clue sheets',
  cone: 'Cones',
  landmark: 'Colored landmark cones',
  colored: 'Colored landmark cones',
  pattern: 'Geometric-O maps',
  'geometric-o map': 'Geometric-O maps',
  master: 'All-checkpoints map',
  reference: 'All-checkpoints map',
  'all-checkpoints': 'All-checkpoints map',
  orienteering: 'Orienteering maps',
  scorecard: 'Scorecards and pencils',
  whistle: 'Whistle or gathering signal',
  gathering: 'Whistle or gathering signal',
  'small whiteboard': 'Small whiteboard and markers',
  'results whiteboard': 'Results whiteboard',
  whiteboard: 'Small whiteboard and markers',
  flag: 'Flags or pinnies',
  pinnie: 'Flags or pinnies',
  animal: 'Animal pictures',
  'animal-picture checkpoint': 'Animal pictures',
  basketball: 'Basketball court maps',
  'start/finish': 'Start/finish markers',
  clothespin: 'Clothespins',
  'index card': 'Index cards',
  pencil: 'Pencils',
  'flagging tape': 'Flagging tape',
  'black marker': 'Black marker',
  'gym mat': 'Obstacle-building equipment',
  'jump rope': 'Obstacle-building equipment',
  'obstacle-building': 'Obstacle-building equipment',
};

const byName = new Map<string, MaterialInfo>();
for (const entry of materialEntries) {
  byName.set(entry.name.toLowerCase(), entry);
}

export function lookupMaterial(name: string): MaterialInfo | null {
  const key = name.toLowerCase().trim();

  // Exact match on canonical name
  const exact = byName.get(key);
  if (exact) return exact;

  // Keyword-based match: find the first keyword that appears in the input
  for (const [keyword, canonicalName] of Object.entries(keywordMap)) {
    if (key.includes(keyword)) {
      return byName.get(canonicalName.toLowerCase()) || null;
    }
  }

  return null;
}

export default materialEntries;
