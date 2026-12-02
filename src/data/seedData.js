// Seed data for IDEON - Alva's Institute of Engineering & Technology (AIET), Mijar

export const AIET_COURSES = [
  {
    id: "agri",
    name: "Agricultural Engineering",
    shortName: "Agri Engg",
    code: "AG",
    description: "Smart farming, precision agriculture, irrigation robotics, and post-harvest engineering.",
    icon: "Wheat",
    stats: { ideasCount: 6, studentsCount: 42 }
  },
  {
    id: "aiml",
    name: "Artificial Intelligence & Machine Learning Engineering",
    shortName: "AI & ML",
    code: "AIML",
    description: "Deep learning, computer vision, natural language processing, and autonomous systems.",
    icon: "Brain",
    stats: { ideasCount: 14, studentsCount: 96 }
  },
  {
    id: "civil",
    name: "Civil Engineering",
    shortName: "Civil",
    code: "CV",
    description: "Sustainable infrastructure, smart structures, geotechnics, and environmental engineering.",
    icon: "Building2",
    stats: { ideasCount: 5, studentsCount: 38 }
  },
  {
    id: "cse",
    name: "Computer Science & Engineering",
    shortName: "CSE Core",
    code: "CSE",
    description: "Distributed systems, cloud computing, algorithms, compilers, and full-stack software.",
    icon: "Code2",
    stats: { ideasCount: 18, studentsCount: 140 }
  },
  {
    id: "cse-iot-cyber",
    name: "Computer Science & Engineering (IoT & Cyber Security including Blockchain Technology)",
    shortName: "CSE (IoT & Cyber)",
    code: "CS-ICB",
    description: "Embedded IoT networks, ethical hacking, cryptographic protocols, and Web3/Blockchain dApps.",
    icon: "ShieldAlert",
    stats: { ideasCount: 9, studentsCount: 64 }
  },
  {
    id: "cse-ds",
    name: "Computer Science & Engineering (Data Science)",
    shortName: "CSE (Data Science)",
    code: "CS-DS",
    description: "Big data analytics, predictive modeling, statistical learning, and business intelligence.",
    icon: "Database",
    stats: { ideasCount: 11, studentsCount: 78 }
  },
  {
    id: "cse-design",
    name: "Computer Science & Engineering (Design)",
    shortName: "CSE (Design)",
    code: "CS-DES",
    description: "UI/UX engineering, interactive computing, AR/VR human-computer interfaces, and product design.",
    icon: "Palette",
    stats: { ideasCount: 7, studentsCount: 52 }
  },
  {
    id: "ece",
    name: "Electronics & Communication Engineering",
    shortName: "ECE",
    code: "EC",
    description: "VLSI design, RF communication, signal processing, FPGA hardware, and embedded microcontrollers.",
    icon: "Cpu",
    stats: { ideasCount: 10, studentsCount: 88 }
  },
  {
    id: "ise",
    name: "Information Science & Engineering",
    shortName: "ISE",
    code: "IS",
    description: "Enterprise information systems, cloud architecture, network security, and data pipelines.",
    icon: "Network",
    stats: { ideasCount: 8, studentsCount: 60 }
  },
  {
    id: "mech",
    name: "Mechanical Engineering",
    shortName: "Mechanical",
    code: "ME",
    description: "Mechatronics, electric vehicle power trains, thermal dynamics, CAD/CAM, and robotics.",
    icon: "Cog",
    stats: { ideasCount: 9, studentsCount: 65 }
  },
  {
    id: "mba",
    name: "MBA",
    shortName: "MBA",
    code: "MBA",
    description: "Tech entrepreneurship, venture finance, product marketing, supply chain, and project management.",
    icon: "Briefcase",
    stats: { ideasCount: 6, studentsCount: 45 }
  }
];

// Stylized safe vector sample avatars (grayscale monochrome portraits)
const createSampleAvatar = (bgFill, shape) => {
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='${bgFill}'/%3E%3Ccircle cx='50' cy='38' r='20' fill='%23ffffff' fill-opacity='0.9'/%3E%3Cpath d='${shape}' fill='%23ffffff' fill-opacity='0.9'/%3E%3C/svg%3E`;
};

export const INITIAL_STUDENTS = [
  {
    id: "user-1",
    name: "Rohan Shenoy",
    username: "rohan_shenoy",
    email: "rohan.shenoy@gmail.com",
    avatar: "RS",
    avatarUrl: createSampleAvatar('%2318181b', 'M20,88 C20,68 34,64 50,64 C66,64 80,68 80,88 Z'),
    course: "Artificial Intelligence & Machine Learning Engineering",
    year: "3rd Year",
    bio: "AI/ML tinkerer at AIET Mijar. Passionate about computer vision, edge AI on drones, and regional agricultural tech.",
    skills: ["PyTorch", "OpenCV", "FastAPI", "ROS2", "TensorRT", "Edge TPU"],
    interests: ["AgriTech", "Computer Vision", "Drones", "Smart Sensors"],
    stats: { ideasPosted: 3, projectsJoined: 2, karma: 340 }
  },
  {
    id: "user-2",
    name: "Ananya Hegde",
    username: "ananya_agri",
    email: "ananya.hegde@gmail.com",
    avatar: "AH",
    avatarUrl: createSampleAvatar('%2327272a', 'M22,88 C22,70 35,66 50,66 C65,66 78,70 78,88 Z'),
    course: "Agricultural Engineering",
    year: "4th Year",
    bio: "Working on precision sprayers for Arecanut & Coconut trees in Dakshina Kannada. Looking for mechatronics & software collaborators.",
    skills: ["Precision Irrigation", "Crop Pathology", "CAD Design", "GIS Mapping"],
    interests: ["Agri Automation", "Sustainable Farming", "Soil Health"],
    stats: { ideasPosted: 2, projectsJoined: 3, karma: 285 }
  },
  {
    id: "user-3",
    name: "Karthik Bhat",
    username: "karthik_bhat",
    email: "karthik.bhat.iot@gmail.com",
    avatar: "KB",
    avatarUrl: createSampleAvatar('%2309090b', 'M18,90 C18,72 32,65 50,65 C68,65 82,72 82,90 Z'),
    course: "Computer Science & Engineering (IoT & Cyber Security including Blockchain Technology)",
    year: "3rd Year",
    bio: "Security researcher and Solidity developer. Building tamper-proof verification tools for universities & autonomous IoT identity.",
    skills: ["Solidity", "Hardhat", "Cryptography", "ESP32", "MQTT", "Go"],
    interests: ["Web3", "Zero Knowledge", "IoT Security", "Smart Contracts"],
    stats: { ideasPosted: 2, projectsJoined: 1, karma: 310 }
  },
  {
    id: "user-4",
    name: "Prathiksha Rao",
    username: "prathi_design",
    email: "prathiksha.rao@gmail.com",
    avatar: "PR",
    avatarUrl: createSampleAvatar('%233f3f46', 'M24,88 C24,70 36,66 50,66 C64,66 76,70 76,88 Z'),
    course: "Computer Science & Engineering (Design)",
    year: "2nd Year",
    bio: "Designing accessible digital experiences & 3D user interfaces. Believer in human-centered engineering for rural communities.",
    skills: ["Figma", "Design Systems", "Three.js", "React", "User Research", "Prototyping"],
    interests: ["UI/UX", "Spatial Computing", "Accessibility", "Design Systems"],
    stats: { ideasPosted: 2, projectsJoined: 2, karma: 195 }
  },
  {
    id: "user-5",
    name: "Vikram Poojary",
    username: "vikram_mech",
    email: "vikram.poojary@gmail.com",
    avatar: "VP",
    avatarUrl: createSampleAvatar('%2318181b', 'M16,92 C16,70 30,64 50,64 C70,64 84,70 84,92 Z'),
    course: "Mechanical Engineering",
    year: "4th Year",
    bio: "Formula Student chassis lead. Interested in EV powertrain modularity, battery thermal safety, and rapid 3D printing.",
    skills: ["SolidWorks", "ANSYS FEA", "Powertrain Sizing", "3D Printing", "Welding & Fab"],
    interests: ["Electric Vehicles", "Aerodynamics", "Robotics", "Clean Energy"],
    stats: { ideasPosted: 3, projectsJoined: 2, karma: 420 }
  },
  {
    id: "user-6",
    name: "Sanjana Shetty",
    username: "sanjana_mba",
    email: "sanjana.shetty@gmail.com",
    avatar: "SS",
    avatarUrl: createSampleAvatar('%2327272a', 'M22,88 C22,68 34,65 50,65 C66,65 78,68 78,88 Z'),
    course: "MBA",
    year: "1st Year",
    bio: "Finance & Marketing major at AIET. Assisting engineering student teams with pitch decks, go-to-market strategies, and grant applications.",
    skills: ["Pitch Decks", "Financial Modeling", "Market Research", "Product Strategy", "Grant Writing"],
    interests: ["Venture Capital", "Rural Fintech", "Startup Incubation"],
    stats: { ideasPosted: 1, projectsJoined: 3, karma: 230 }
  },
  {
    id: "user-7",
    name: "Gautham Pai",
    username: "gautham_ece",
    email: "gautham.pai@gmail.com",
    avatar: "GP",
    avatarUrl: createSampleAvatar('%2309090b', 'M20,90 C20,70 34,65 50,65 C66,65 80,70 80,90 Z'),
    course: "Electronics & Communication Engineering",
    year: "3rd Year",
    bio: "Low-power embedded systems developer. Working on LoRaWAN long-range telemetry nodes across rural Dakshina Kannada.",
    skills: ["Embedded C", "KiCAD", "LoRaWAN", "STM32", "TinyML"],
    interests: ["Wireless Telemetry", "Hardware Hacking", "Smart Campus"],
    stats: { ideasPosted: 1, projectsJoined: 2, karma: 270 }
  },
  {
    id: "user-8",
    name: "Tanvi Kulal",
    username: "tanvi_civil",
    email: "tanvi.kulal@gmail.com",
    avatar: "TK",
    avatarUrl: createSampleAvatar('%233f3f46', 'M22,90 C22,72 35,66 50,66 C65,66 78,72 78,90 Z'),
    course: "Civil Engineering",
    year: "4th Year",
    bio: "Investigating geo-polymer concrete and flood vulnerability modeling along the Western Ghats and coastal river basins.",
    skills: ["AutoCAD", "ETABS", "GIS Hydrology", "Material Testing"],
    interests: ["Green Building", "Disaster Resilience", "Structural Health Monitoring"],
    stats: { ideasPosted: 1, projectsJoined: 1, karma: 180 }
  }
];

// Technical Schematic SVGs for Project Posts (strict monochrome style)
const IDEA_ILLUSTRATIONS = {
  drone: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 240' width='100%25'%3E%3Crect width='600' height='240' fill='%23121214' rx='12'/%3E%3Cpath d='M20 220 L580 220' stroke='%2327272a' stroke-width='2' stroke-dasharray='4 4'/%3E%3Ccircle cx='300' cy='110' r='28' fill='%2318181b' stroke='%23ffffff' stroke-width='2'/%3E%3Cpath d='M200 110 L400 110 M300 40 L300 180' stroke='%2371717a' stroke-width='3'/%3E%3Cellipse cx='180' cy='110' rx='42' ry='8' fill='none' stroke='%23a1a1aa' stroke-width='2'/%3E%3Cellipse cx='420' cy='110' rx='42' ry='8' fill='none' stroke='%23a1a1aa' stroke-width='2'/%3E%3Crect x='285' y='145' width='30' height='24' rx='4' fill='%2327272a' stroke='%23ffffff' stroke-width='1.5'/%3E%3Ctext x='300' y='161' fill='%23ffffff' font-family='monospace' font-size='9' text-anchor='middle'%3ENPU%3C/text%3E%3Cpath d='M275 175 L220 220 M325 175 L380 220' stroke='%23ffffff' stroke-width='1.5' stroke-dasharray='3 3' stroke-opacity='0.6'/%3E%3Ctext x='300' y='205' fill='%23a1a1aa' font-family='monospace' font-size='10' text-anchor='middle'%3EMicro-Droplet Targeted Spray Cone%3C/text%3E%3Ctext x='30' y='35' fill='%23ffffff' font-family='monospace' font-size='11' font-weight='bold'%3EARECAGUARD V1.2 ARCHITECTURE%3C/text%3E%3Ctext x='570' y='35' fill='%2371717a' font-family='monospace' font-size='9' text-anchor='end'%3EYOLOv11 INT8 • 22ms%3C/text%3E%3C/svg%3E`,
  
  blockchain: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 240' width='100%25'%3E%3Crect width='600' height='240' fill='%23121214' rx='12'/%3E%3Crect x='40' y='75' width='120' height='90' rx='8' fill='%2318181b' stroke='%23ffffff' stroke-width='1.5'/%3E%3Ctext x='100' y='110' fill='%23ffffff' font-family='monospace' font-size='11' font-weight='bold' text-anchor='middle'%3EAIET USN%3C/text%3E%3Ctext x='100' y='130' fill='%23a1a1aa' font-family='monospace' font-size='9' text-anchor='middle'%3EPrivate Marks%3C/text%3E%3Cpath d='M170 120 L230 120' stroke='%23ffffff' stroke-width='2' stroke-dasharray='4 2'/%3E%3Cpolygon points='230,120 220,115 220,125' fill='%23ffffff'/%3E%3Crect x='240' y='65' width='130' height='110' rx='8' fill='%2327272a' stroke='%23ffffff' stroke-width='2'/%3E%3Ctext x='305' y='110' fill='%23ffffff' font-family='monospace' font-size='12' font-weight='bold' text-anchor='middle'%3Ezk-SNARK%3C/text%3E%3Ctext x='305' y='130' fill='%23d4d4d8' font-family='monospace' font-size='9' text-anchor='middle'%3ECircom Proof%3C/text%3E%3Cpath d='M380 120 L440 120' stroke='%23ffffff' stroke-width='2' stroke-dasharray='4 2'/%3E%3Cpolygon points='440,120 430,115 430,125' fill='%23ffffff'/%3E%3Crect x='450' y='75' width='110' height='90' rx='8' fill='%2318181b' stroke='%23ffffff' stroke-width='1.5'/%3E%3Ctext x='505' y='110' fill='%23ffffff' font-family='monospace' font-size='11' font-weight='bold' text-anchor='middle'%3ERecruiter%3C/text%3E%3Ctext x='505' y='130' fill='%23a1a1aa' font-family='monospace' font-size='9' text-anchor='middle'%3EValid (True)%3C/text%3E%3Ctext x='30' y='35' fill='%23ffffff' font-family='monospace' font-size='11' font-weight='bold'%3EZERO-KNOWLEDGE VERIFICATION FLOW%3C/text%3E%3Ctext x='570' y='35' fill='%2371717a' font-family='monospace' font-size='9' text-anchor='end'%3EPolygon Amoy Testnet%3C/text%3E%3C/svg%3E`,
  
  battery: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 240' width='100%25'%3E%3Crect width='600' height='240' fill='%23121214' rx='12'/%3E%3Crect x='60' y='60' width='480' height='120' rx='12' fill='%2318181b' stroke='%23ffffff' stroke-width='2'/%3E%3Crect x='90' y='85' width='70' height='70' rx='6' fill='%2327272a' stroke='%2371717a'/%3E%3Crect x='180' y='85' width='70' height='70' rx='6' fill='%2327272a' stroke='%2371717a'/%3E%3Crect x='270' y='85' width='70' height='70' rx='6' fill='%2327272a' stroke='%2371717a'/%3E%3Crect x='360' y='85' width='70' height='70' rx='6' fill='%2327272a' stroke='%2371717a'/%3E%3Crect x='450' y='85' width='60' height='70' rx='6' fill='%233f3f46' stroke='%23ffffff'/%3E%3Ctext x='480' y='125' fill='%23ffffff' font-family='monospace' font-size='10' text-anchor='middle'%3EBMS%3C/text%3E%3Cpath d='M60 120 L30 120 M540 120 L570 120' stroke='%23ffffff' stroke-width='4'/%3E%3Ctext x='30' y='35' fill='%23ffffff' font-family='monospace' font-size='11' font-weight='bold'%3EMODULAR PCM HONEYCOMB THERMAL JACKET%3C/text%3E%3Ctext x='570' y='35' fill='%2371717a' font-family='monospace' font-size='9' text-anchor='end'%3EMax Temp 38.4C @ 1.5C%3C/text%3E%3C/svg%3E`,

  concrete: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 240' width='100%25'%3E%3Crect width='600' height='240' fill='%23121214' rx='12'/%3E%3Crect x='80' y='60' width='440' height='120' fill='%2327272a' stroke='%2371717a' stroke-width='2'/%3E%3Cpath d='M300 60 Q285 100 310 130 T295 180' stroke='%23ffffff' stroke-width='5' fill='none'/%3E%3Ccircle cx='290' cy='95' r='8' fill='%23ffffff'/%3E%3Ccircle cx='312' cy='135' r='8' fill='%23ffffff'/%3E%3Ctext x='340' y='100' fill='%23ffffff' font-family='monospace' font-size='10'%3EPrecipitated Calcite CaCO3%3C/text%3E%3Ctext x='340' y='140' fill='%23a1a1aa' font-family='monospace' font-size='9'%3EAutonomous Crack Closure (0.8mm)%3C/text%3E%3Ctext x='30' y='35' fill='%23ffffff' font-family='monospace' font-size='11' font-weight='bold'%3EBIOCONCRETE MICRO-CRACK HEALING MODEL%3C/text%3E%3Ctext x='570' y='35' fill='%2371717a' font-family='monospace' font-size='9' text-anchor='end'%3EBacillus pseudofirmus%3C/text%3E%3C/svg%3E`
};

export const INITIAL_IDEAS = [
  {
    id: "idea-1",
    authorId: "user-1",
    title: "ArecaGuard: Drone-Mounted Edge AI for Kole Roga (Fruit Rot) Detection in Arecanut Orchards",
    course: "Artificial Intelligence & Machine Learning Engineering",
    stage: "Prototyping",
    imageUrl: IDEA_ILLUSTRATIONS.drone,
    imageCaption: "Fig 1.1: Hailo-8 NPU hardware block & targeted spray cone simulation over arecanut canopy.",
    problem: "Arecanut farmers in Mijar, Moodbidri, and across Dakshina Kannada suffer severe crop loss annually from Kole Roga (Mahali fruit rot fungus) during monsoon. Manual tree climbing is dangerous, labor is scarce, and generic spraying wastes expensive fungicides.",
    solution: "A lightweight tethered quadcopter equipped with an onboard Raspberry Pi 5 + Hailo-8 NPU running a quantized YOLOv11 model. It flies through canopy rows, spots early yellow-spot fungal infections in real-time, and triggers targeted micro-doses of copper sulphate directly onto affected bunches.",
    tags: ["AgriTech", "Computer Vision", "Edge AI", "Drones", "YOLOv11"],
    skillsNeeded: ["ROS2 Drone Navigation", "Agri Pest Identification", "Lightweight Spray Actuator CAD", "GCS Mobile App"],
    lookingForCollaborators: true,
    collaboratorsNeededDesc: "Need 1 Agricultural Engg student for chemical dosage validation and 1 Mechanical student for spray pump gimbal design.",
    likesCount: 38,
    likedByMe: true,
    bookmarksCount: 19,
    bookmarkedByMe: false,
    createdAt: "2026-11-18T10:30:00Z",
    hasWorkspace: true,
    workspaceId: "ws-1",
    comments: [
      {
        id: "c-1",
        authorId: "user-2",
        authorName: "Ananya Hegde",
        authorUsername: "ananya_agri",
        authorAvatar: "AH",
        text: "This is desperately needed in Mijar! I have access to test farms near AIET campus where we can validate the spray droplet size. Count me in for the Agri domain testing.",
        createdAt: "2026-11-18T11:15:00Z"
      },
      {
        id: "c-2",
        authorId: "user-5",
        authorName: "Vikram Poojary",
        authorUsername: "vikram_mech",
        authorAvatar: "VP",
        text: "For the spray gimbal, we can 3D print a carbon-fiber reinforced dual-axis mount in the Mech lab. Let's discuss payload balancing.",
        createdAt: "2026-11-18T12:05:00Z"
      }
    ],
    joinRequests: [
      {
        id: "req-1",
        applicantId: "user-7",
        applicantName: "Gautham Pai",
        applicantCourse: "Electronics & Communication Engineering",
        applicantYear: "3rd Year",
        role: "Embedded Hardware & Telemetry",
        message: "Hey Rohan! I can build the custom power distribution board and LoRa telemetry link between the drone and the ground station laptop.",
        status: "pending",
        requestedAt: "2026-11-18T13:20:00Z"
      }
    ]
  },
  {
    id: "idea-2",
    authorId: "user-3",
    title: "VeriAIET: Zero-Knowledge Decentralized Degree & Micro-Credential Verifier",
    course: "Computer Science & Engineering (IoT & Cyber Security including Blockchain Technology)",
    stage: "In Progress",
    imageUrl: IDEA_ILLUSTRATIONS.blockchain,
    imageCaption: "Fig 2.1: Privacy-preserving zk-SNARK cryptographic verification pipeline on Polygon.",
    problem: "Verifying transcripts, semester grade cards, and bonafide certificates for higher studies or background checks takes weeks of manual paperwork through university registrar offices, with constant risk of fake credential scams.",
    solution: "A zero-knowledge soulbound credential protocol on Polygon. AIET college administration issues cryptographically signed soulbound tokens to students' DigiLocker or crypto wallets. Recruiters can verify GPA cutoffs (e.g., 'Is CGPA >= 8.5?') without exposing private marks sheets using zk-SNARK proofs.",
    tags: ["Blockchain", "Zero Knowledge", "CyberSecurity", "Polygon", "Smart Contracts"],
    skillsNeeded: ["Solidity", "Circom / SnarkJS", "React UI/UX", "DigiLocker API Integration"],
    lookingForCollaborators: true,
    collaboratorsNeededDesc: "Seeking a CSE Design or Frontend student to build an ultra-clean verification portal for campus recruiters.",
    likesCount: 29,
    likedByMe: false,
    bookmarksCount: 14,
    bookmarkedByMe: true,
    createdAt: "2026-11-17T18:45:00Z",
    hasWorkspace: true,
    workspaceId: "ws-2",
    comments: [
      {
        id: "c-3",
        authorId: "user-4",
        authorName: "Prathiksha Rao",
        authorUsername: "prathi_design",
        authorAvatar: "PR",
        text: "The zk verification flow sounds super cool. I can build an intuitive drag-and-drop certificate verification UI with zero clutter.",
        createdAt: "2026-11-17T20:10:00Z"
      }
    ],
    joinRequests: []
  },
  {
    id: "idea-3",
    authorId: "user-5",
    title: "Modular Quick-Swap Thermal-Cooled Battery Enclosure for Campus Electric Shuttles",
    course: "Mechanical Engineering",
    stage: "Planning",
    imageUrl: IDEA_ILLUSTRATIONS.battery,
    imageCaption: "Fig 3.1: Modular LiFePO4 battery pack layout with phase-change material thermal cooling jackets.",
    problem: "Electric two-wheelers and campus utility carts face battery degradation and fire risks in humid, high-temperature coastal weather. Slow charging means vehicles stay out of service for hours during peak class transition times.",
    solution: "A standard modular LiFePO4 battery pack utilizing phase-change material (PCM) honeycomb thermal jackets with a 30-second mechanical latching mechanism. Paired with a smart solar-powered swap cabinet installed at AIET main gate.",
    tags: ["Electric Vehicles", "Thermal Engineering", "CleanTech", "CAD/FEA", "Battery Tech"],
    skillsNeeded: ["ANSYS Thermal Simulation", "Battery Management System (BMS)", "SolidWorks", "IoT Telemetry"],
    lookingForCollaborators: true,
    collaboratorsNeededDesc: "Looking for an ECE student for the BMS CAN-bus circuit and an MBA student to calculate payback economics for college fleets.",
    likesCount: 44,
    likedByMe: true,
    bookmarksCount: 22,
    bookmarkedByMe: true,
    createdAt: "2026-11-17T14:10:00Z",
    hasWorkspace: true,
    workspaceId: "ws-3",
    comments: [
      {
        id: "c-4",
        authorId: "user-6",
        authorName: "Sanjana Shetty",
        authorUsername: "sanjana_mba",
        authorAvatar: "SS",
        text: "I analyzed the operational costs of AIET campus petrol buggies last semester. A modular swap model can break even within 14 months! Let's build the investment pitch.",
        createdAt: "2026-11-17T16:00:00Z"
      }
    ],
    joinRequests: []
  },
  {
    id: "idea-4",
    authorId: "user-8",
    title: "Self-Healing Bio-Concrete with Coastal Quarry Silt for Western Ghats Slope Retaining Walls",
    course: "Civil Engineering",
    stage: "Concept Validation",
    imageUrl: IDEA_ILLUSTRATIONS.concrete,
    imageCaption: "Fig 4.1: Bacterial spore germination mechanism precipitating calcite in micro-fractures.",
    problem: "Road cuttings and retaining walls along NH-169 and Western Ghats ghat sections experience micro-cracking due to intense monsoon runoff, leading to slope failures and high maintenance costs.",
    solution: "Incorporating Bacillus pseudofirmus bacterial endospores and calcium lactate micro-capsules alongside locally sourced granite quarry silt from Moodbidri crushers. When water infiltrates cracks, bacteria activate, precipitate limestone (calcite), and seal fractures up to 0.8mm autonomously.",
    tags: ["Green Materials", "Structural Health", "BioConcrete", "Slope Stability"],
    skillsNeeded: ["Concrete Mix Design", "Compressive Strength Testing", "Microbial Culture", "GIS Hazard Mapping"],
    lookingForCollaborators: true,
    collaboratorsNeededDesc: "Seeking an Agri or Biotechnology enthusiast for spore germination tests and a Data Science student for crack vision measurement.",
    likesCount: 21,
    likedByMe: false,
    bookmarksCount: 8,
    bookmarkedByMe: false,
    createdAt: "2026-11-16T12:00:00Z",
    hasWorkspace: false,
    workspaceId: null,
    comments: [],
    joinRequests: []
  },
  {
    id: "idea-5",
    authorId: "user-4",
    title: "Voice-Assisted Rural Tulu & Kannada Patient Intake Kiosk for Primary Health Centers",
    course: "Computer Science & Engineering (Design)",
    stage: "Prototyping",
    problem: "Elderly and rural patients at community clinics often struggle with complex paper forms and English/Hindi computer screens, leading to missed symptoms and long triage wait times.",
    solution: "An interactive tactile touchscreen kiosk featuring an expressive avatar that speaks conversational Tulu and Coastal Kannada. It conducts basic symptom intake, records pulse oximetry, and prints a synthesized doctor-summary token with triage priority.",
    tags: ["UI/UX Design", "Regional NLP", "Healthcare", "Speech Recognition", "Accessibility"],
    skillsNeeded: ["Tulu/Kannada Whisper Speech Model", "Touchscreen UI", "Hardware Housing Ergonomics"],
    lookingForCollaborators: true,
    collaboratorsNeededDesc: "Need an AIML student with speech-to-text fine-tuning experience.",
    likesCount: 33,
    likedByMe: true,
    bookmarksCount: 16,
    bookmarkedByMe: false,
    createdAt: "2026-11-15T09:30:00Z",
    hasWorkspace: false,
    workspaceId: null,
    comments: [],
    joinRequests: []
  },
  {
    id: "idea-6",
    authorId: "user-6",
    title: "Direct-to-Institution Farm Produce Procurement Platform for AIET Mega-Hostel Mess",
    course: "MBA",
    stage: "Idea Phase",
    problem: "The Alva's campus food mess serves over 8,000 meals daily, yet purchases vegetables through 3 layers of middlemen at APMC Mangaluru, while nearby Mijar farmers receive low prices and battle perishable waste.",
    solution: "A transparent B2B reverse-auction marketplace directly connecting local farmer producer organizations (FPOs) in Belthangady, Karkala, and Moodbidri with college mess managers. Provides guaranteed next-day wholesale purchase commitments, dynamic pricing, and quality grading.",
    tags: ["Supply Chain", "Fintech", "AgriBusiness", "B2B Marketplace", "ERP"],
    skillsNeeded: ["Database Design (PostgreSQL)", "React Native or PWA", "Vendor Operations"],
    lookingForCollaborators: true,
    collaboratorsNeededDesc: "Looking for 1 CSE or ISE developer to build the procurement and inventory dashboard.",
    likesCount: 27,
    likedByMe: false,
    bookmarksCount: 11,
    bookmarkedByMe: false,
    createdAt: "2026-11-14T16:20:00Z",
    hasWorkspace: false,
    workspaceId: null,
    comments: [],
    joinRequests: []
  }
];

export const INITIAL_PROJECT_WORKSPACES = [
  {
    id: "ws-1",
    ideaId: "idea-1",
    title: "ArecaGuard Drone System",
    course: "Artificial Intelligence & Machine Learning Engineering",
    leadStudentId: "user-1",
    description: "Developing the autonomous edge AI drone for real-time Kole Roga detection in coastal Karnataka arecanut plantations.",
    stage: "Prototyping",
    repoUrl: "github.com/aiet-projects/arecaguard-drone",
    members: [
      { studentId: "user-1", role: "Project Lead & AI Model Engineer", joinedAt: "2026-11-01" },
      { studentId: "user-2", role: "Agri Agronomist & Field Tester", joinedAt: "2026-11-04" },
      { studentId: "user-5", role: "Mechanical Chassis & Gimbal Specialist", joinedAt: "2026-11-08" }
    ],
    tasks: [
      { id: "t-1", title: "Collect 500 annotated Kole Roga infected arecanut bunch photos from Beluvai farms", status: "done", assigneeId: "user-2", priority: "high" },
      { id: "t-2", title: "Train YOLOv11 nano model on Nvidia GPU workstation in AIET lab", status: "done", assigneeId: "user-1", priority: "high" },
      { id: "t-3", title: "Quantize weights to INT8 for Hailo-8 NPU edge deployment", status: "in-progress", assigneeId: "user-1", priority: "high" },
      { id: "t-4", title: "Design 3D printable dual-axis spray gimbal in SolidWorks", status: "in-progress", assigneeId: "user-5", priority: "medium" },
      { id: "t-5", title: "Calibrate micro-solenoid valve flow rate for copper oxychloride mix", status: "todo", assigneeId: "user-2", priority: "medium" },
      { id: "t-6", title: "Test GPS waypoint automated hover at 7m height over canopy", status: "todo", assigneeId: "user-1", priority: "low" }
    ],
    updates: [
      {
        id: "u-1",
        authorId: "user-1",
        authorName: "Rohan Shenoy",
        date: "2026-11-16",
        title: "Achieved 94.2% mAP on Kole Roga detection test split",
        content: "Completed model validation against 1,200 labeled field images. Detection latency is down to 22ms on the Hailo accelerator."
      },
      {
        id: "u-2",
        authorId: "user-5",
        authorName: "Vikram Poojary",
        date: "2026-11-14",
        title: "3D Printed Gimbal Prototype v1 Tested",
        content: "Tested servo stability under simulated rotor downdraft. Carbon PLA holds up well, reducing overall payload weight by 180 grams."
      }
    ],
    discussions: [
      {
        id: "d-1",
        authorId: "user-1",
        authorName: "Rohan Shenoy",
        authorAvatar: "RS",
        text: "Team, we received field test permission from the Mijar farm owner for this Saturday morning. Let's aim to assemble the integrated frame by Friday 4 PM.",
        createdAt: "2026-11-18T09:00:00Z"
      },
      {
        id: "d-2",
        authorId: "user-2",
        authorName: "Ananya Hegde",
        authorAvatar: "AH",
        text: "Awesome! I have prepared the 0.2% Bordeaux mixture and calibrated the spray nozzle spray angle to 45 degrees.",
        createdAt: "2026-11-18T09:45:00Z"
      },
      {
        id: "d-3",
        authorId: "user-5",
        authorName: "Vikram Poojary",
        authorAvatar: "VP",
        text: "Frame is ready on the test bench in Mech Lab 2. I'll mount the carbon landing gear tonight.",
        createdAt: "2026-11-18T10:12:00Z"
      }
    ]
  },
  {
    id: "ws-2",
    ideaId: "idea-2",
    title: "VeriAIET Zero-Knowledge Protocol",
    course: "Computer Science & Engineering (IoT & Cyber Security including Blockchain Technology)",
    leadStudentId: "user-3",
    description: "Decentralized privacy-preserving academic credential verification for Alva's engineering students.",
    stage: "In Progress",
    repoUrl: "github.com/aiet-projects/veriaiet-protocol",
    members: [
      { studentId: "user-3", role: "Lead Smart Contract Architect", joinedAt: "2026-11-05" },
      { studentId: "user-4", role: "UI/UX & Frontend Lead", joinedAt: "2026-11-10" }
    ],
    tasks: [
      { id: "vt-1", title: "Write Soulbound ERC-5192 smart contract for non-transferable degree tokens", status: "done", assigneeId: "user-3", priority: "high" },
      { id: "vt-2", title: "Design zk-SNARK circuit in Circom to prove GPA >= cutoff threshold", status: "in-progress", assigneeId: "user-3", priority: "high" },
      { id: "vt-3", title: "Build dark-mode recruiter verification dashboard mockup in Figma", status: "done", assigneeId: "user-4", priority: "medium" },
      { id: "vt-4", title: "Connect wagmi / ethers provider to Polygon Amoy testnet", status: "todo", assigneeId: "user-4", priority: "medium" }
    ],
    updates: [
      {
        id: "vu-1",
        authorId: "user-3",
        authorName: "Karthik Bhat",
        date: "2026-11-15",
        title: "ERC-5192 Deployed to Polygon Amoy Testnet",
        content: "Successfully locked soulbound token transfers. Token ID maps directly to VTU USN hash without revealing student identity."
      }
    ],
    discussions: [
      {
        id: "vd-1",
        authorId: "user-3",
        authorName: "Karthik Bhat",
        authorAvatar: "KB",
        text: "Prathiksha, the smart contract functions are ready. Can we wire up the verification badge component in React next?",
        createdAt: "2026-11-17T11:00:00Z"
      },
      {
        id: "vd-2",
        authorId: "user-4",
        authorName: "Prathiksha Rao",
        authorAvatar: "PR",
        text: "Yes! I've finalized the component library in clean monochrome style. Will hook it up today.",
        createdAt: "2026-11-17T11:30:00Z"
      }
    ]
  },
  {
    id: "ws-3",
    ideaId: "idea-3",
    title: "Modular Quick-Swap EV Battery",
    course: "Mechanical Engineering",
    leadStudentId: "user-5",
    description: "Developing quick-swap, phase-change cooled battery packs for AIET campus electric carts and student two-wheelers.",
    stage: "Planning",
    repoUrl: "github.com/aiet-projects/modular-ev-battery",
    members: [
      { studentId: "user-5", role: "Mechanical Powertrain Lead", joinedAt: "2026-11-02" },
      { studentId: "user-6", role: "Financial & GTM Strategist", joinedAt: "2026-11-12" }
    ],
    tasks: [
      { id: "et-1", title: "CFD analysis of wax-based PCM cooling jacket under 45C ambient temperature", status: "done", assigneeId: "user-5", priority: "high" },
      { id: "et-2", title: "Build campus fleet operational cost model & ROI projection", status: "done", assigneeId: "user-6", priority: "medium" },
      { id: "et-3", title: "Design mechanical quick-latch guide rails for 12kg pack weight", status: "in-progress", assigneeId: "user-5", priority: "high" }
    ],
    updates: [
      {
        id: "eu-1",
        authorId: "user-5",
        authorName: "Vikram Poojary",
        date: "2026-11-15",
        title: "Thermal simulation completed",
        content: "Max cell temperature under continuous 1.5C discharge capped at 38.4C, well below the 45C safety threshold."
      }
    ],
    discussions: []
  }
];

export const INITIAL_CONVERSATIONS = [
  {
    id: "conv-1",
    participantId: "user-2",
    participantName: "Ananya Hegde",
    participantUsername: "ananya_agri",
    participantCourse: "Agricultural Engineering",
    participantAvatar: "AH",
    unreadCount: 1,
    messages: [
      {
        id: "m-1",
        senderId: "user-2",
        text: "Hi Rohan! Saw your ArecaGuard project post on IDEON. It's brilliant. Our Agri department has test plots right across the bridge from AIET.",
        timestamp: "2026-11-18T10:45:00Z"
      },
      {
        id: "m-2",
        senderId: "user-1",
        text: "Hey Ananya! Thanks so much. We really need someone with plant pathology expertise to make sure we don't misclassify nutritional deficiency as Kole Roga.",
        timestamp: "2026-11-18T11:00:00Z"
      },
      {
        id: "m-3",
        senderId: "user-2",
        text: "I have high-resolution photos of infected areca bunches from Beluvai. Can we meet at the AIET Central Library incubation room after 4 PM?",
        timestamp: "2026-11-18T11:20:00Z"
      }
    ]
  },
  {
    id: "conv-2",
    participantId: "user-3",
    participantName: "Karthik Bhat",
    participantUsername: "karthik_bhat",
    participantCourse: "Computer Science & Engineering (IoT & Cyber Security)",
    participantAvatar: "KB",
    unreadCount: 0,
    messages: [
      {
        id: "m-4",
        senderId: "user-3",
        text: "Hey Rohan, are you guys planning to integrate edge device authentication into the drone? We could use cryptographic signatures for drone telemetry.",
        timestamp: "2026-11-17T15:10:00Z"
      },
      {
        id: "m-5",
        senderId: "user-1",
        text: "That would prevent spoofing when multiple drones operate in adjacent estates! Let's definitely hook up your IoT crypto module once the flight controller is calibrated.",
        timestamp: "2026-11-17T15:40:00Z"
      }
    ]
  },
  {
    id: "conv-3",
    participantId: "user-4",
    participantName: "Prathiksha Rao",
    participantUsername: "prathi_design",
    participantCourse: "Computer Science & Engineering (Design)",
    participantAvatar: "PR",
    unreadCount: 0,
    messages: [
      {
        id: "m-6",
        senderId: "user-4",
        text: "Hey Rohan! I saw the UI mockup for the ground station app. Would love to help polish the mobile HUD layout so farmers can read telemetry easily under bright sun.",
        timestamp: "2026-11-16T17:25:00Z"
      },
      {
        id: "m-7",
        senderId: "user-1",
        text: "That high-contrast outdoor readability is huge! Would love your help on that.",
        timestamp: "2026-11-16T18:05:00Z"
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    type: "join_request",
    title: "New Collaboration Request",
    actorName: "Gautham Pai",
    actorCourse: "ECE, 3rd Year",
    actorId: "user-7",
    targetTitle: "ArecaGuard Drone System",
    message: "Requested to join as Embedded Hardware & Telemetry Lead.",
    timestamp: "2026-11-18T13:20:00Z",
    read: false,
    actionUrl: "workspace"
  },
  {
    id: "notif-2",
    type: "comment",
    title: "New Idea Discussion",
    actorName: "Ananya Hegde",
    actorCourse: "Agri Engg",
    actorId: "user-2",
    targetTitle: "ArecaGuard Drone",
    message: "Commented: 'This is desperately needed in Mijar! Count me in for Agri field testing.'",
    timestamp: "2026-11-18T11:15:00Z",
    read: false,
    actionUrl: "feed"
  },
  {
    id: "notif-3",
    type: "like",
    title: "Idea Liked",
    actorName: "Vikram Poojary",
    actorCourse: "Mechanical Engg",
    actorId: "user-5",
    targetTitle: "ArecaGuard Drone",
    message: "Liked your project idea.",
    timestamp: "2026-11-18T10:40:00Z",
    read: true,
    actionUrl: "feed"
  },
  {
    id: "notif-4",
    type: "milestone",
    title: "Workspace Milestone Logged",
    actorName: "Vikram Poojary",
    actorCourse: "Mechanical Engg",
    actorId: "user-5",
    targetTitle: "ArecaGuard Drone System",
    message: "Logged milestone: '3D Printed Gimbal Prototype v1 Tested successfully'.",
    timestamp: "2026-11-14T14:30:00Z",
    read: true,
    actionUrl: "workspace"
  }
];

export const TRENDING_TAGS = [
  { tag: "#AgriTechMijar", count: 24, category: "Regional Tech" },
  { tag: "#ArecaGuard", count: 19, category: "Project Spotlight" },
  { tag: "#ZeroKnowledgeAIET", count: 16, category: "CyberSecurity" },
  { tag: "#CleanMobility", count: 14, category: "Engineering" },
  { tag: "#WesternGhatsCivil", count: 11, category: "Sustainability" },
  { tag: "#TuluNLP", count: 9, category: "AI & HCI" }
];
