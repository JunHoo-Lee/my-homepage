export type Publication = {
    title: string;
    authors: string[];
    venue: string;
    year: string;
    link?: string;
    paperLink?: string;
    projectLink?: string;
    /** A playable version of the paper under /play. */
    gameLink?: string;
    codeLink?: string;
    codeLabel?: string;
    presentation?: string;
    category: string;
    subTag: string;
    tldr: string;
};

export type PublicationSection = {
    section: string;
    color: string;
    note?: string;
    items: Publication[];
};

export const PROFILE = {
    "name": "Junhoo Lee",
    "role": "Postdoctoral Researcher",
    "affiliation": "KAIST",
    "email": "junhoo.lee@kaist.ac.kr",
    "website": "https://junhoo.me",
    "scholar": "https://scholar.google.com/citations?user=CvvfGxkAAAAJ",
    "github": "https://github.com/JunHoo-Lee",
    "linkedin": "https://www.linkedin.com/in/junhoo-lee-8483b62a5/",
    "bio": [
        "I view AI through the lens of self-reference. Many of its remarkable capabilities emerge from recursive structures in which a system's own outputs, representations, or experiences feed back into its subsequent operation. I am fascinated by why these structures appear across different levels of AI, how they give rise to new capabilities, and what makes them work.",
        "My current research focuses on robot harnesses, looped models, and continual harnessing, while I remain open to exploring other directions. I am a postdoctoral researcher at KAIST, working with Prof. Jinwoo Shin, and received my Ph.D. from Seoul National University under Prof. Nojun Kwak."
    ]
};

export const EDUCATION = [
    {
        degree: "Ph.D. in Intelligence and Information",
        institution: "Seoul National University",
        period: "Sep 2021 – Aug 2026",
    },
    {
        degree: "B.Sc. in Electrical and Computer Engineering",
        institution: "Seoul National University",
        period: "Mar 2017 – Sep 2021",
    }
];

export const POSTS = [
    {
        title: "The Chatbot Nobody Trained",
        href: "/wplm",
        description: "How a plain-text edit list sets the weights of WPLM, a chatbot that uses infini-gram as its memory.",
        date: "Nov 2026",
    },
    {
        title: "The Mystery of the Unlearned Parameters",
        href: "/mysteryofunlearnedparameters",
        description: "Why huge sparse n-gram tables behave like write-once memory, and what that means for CPU–GPU dual LLMs.",
        date: "Nov 2026",
    },
];

export const LATEST_UPDATE = {
    date: "Sep 2026",
    datetime: "2026-09",
    prefix: "I joined ",
    linkText: "ALIN-LAB",
    link: "https://alinlab.kaist.ac.kr/",
    suffix: " at KAIST as a postdoctoral researcher, working with Prof. Jinwoo Shin.",
};

export const FEATURED_PROJECTS = [
    {
        title: "Template Infilling",
        fullTitle: "Unlocking the Potential of Diffusion Language Models through Template Infilling",
        venue: "ACL 2026",
        detail: "Long Paper · Oral",
        summary: "Template Infilling is a conditioning method for diffusion language models that places structural anchors throughout the target response before filling masked segments.",
        image: "/template-infilling/figure-main.png",
        imageAlt: "Template Infilling method overview",
        projectLink: "/template-infilling",
        paperLink: "https://arxiv.org/abs/2510.13870",
        codeLink: "https://github.com/JunHoo-Lee/Template-Infilling",
    },
    {
        title: "CSF",
        fullTitle: "CSF: Black-box Fingerprinting via Compositional Semantics for Text-to-Image Models",
        venue: "CVPR 2026",
        detail: "Black-box attribution",
        summary: "CSF attributes fine-tuned text-to-image models to their base-model lineages using only query access and compositional, underspecified prompts.",
        image: "/csf/image.png",
        imageAlt: "CSF fingerprinting result table",
        projectLink: "/csf",
        paperLink: "/csf/csf-paper.pdf",
        codeLink: "https://github.com/JunHoo-Lee/csf-t2i-fingerprinting",
    },
    {
        title: "Deep Support Vectors",
        fullTitle: "Deep Support Vectors",
        venue: "NeurIPS 2024",
        detail: "DeepKKT",
        summary: "DeepKKT adapts the Karush–Kuhn–Tucker condition to identify or generate Deep Support Vectors from trained deep classifiers.",
        image: "/dsv/figure-hero.png",
        imageAlt: "Deep Support Vectors qualitative overview",
        projectLink: "/dsv",
        paperLink: "https://arxiv.org/abs/2403.17329",
        codeLink: "https://github.com/JunHoo-Lee/Neurips24_DeepSupportVectors",
    },
];

export const TALKS = [
    {
        year: "2026",
        title: "Compositional Semantic Fingerprinting for Black-box Attribution",
        venue: "SWCS 2026",
        link: "/csf",
    },
    {
        year: "2024",
        title: "Deep Support Vectors: Interpreting Deep Models via Support Vector Extraction",
        venue: "KCC 2024",
        link: "https://arxiv.org/abs/2403.17329",
    },
];

export const HOME_NEWS = [
    {
        date: "Dec 16, 2026",
        datetime: "2026-12-16",
        prefix: "ACRO was accepted to ",
        linkText: "ICLR 2027",
        link: "/acro",
        suffix: ".",
    },
    LATEST_UPDATE,
    {
        date: "Jul 5, 2026",
        datetime: "2026-07-05",
        prefix: "Template Infilling will be presented at ",
        linkText: "ACL 2026",
        link: "/template-infilling",
        suffix: " as a long-paper oral presentation.",
    },
    {
        date: "Jun 5, 2026",
        datetime: "2026-06-05",
        prefix: "CSF was presented at ",
        linkText: "CVPR 2026",
        link: "/csf",
        suffix: ".",
    },
    {
        date: "May 2026",
        datetime: "2026-05",
        prefix: "Selected as an ",
        linkText: "ICML 2026 Gold Reviewer",
        link: "https://icml.cc/Conferences/2026",
        suffix: ".",
    },
    {
        date: "Apr 4, 2026",
        datetime: "2026-04-04",
        prefix: "Template Infilling was accepted to ",
        linkText: "ACL 2026",
        link: "/template-infilling",
        suffix: " as a long paper and oral presentation.",
    },
];

export const NEWS = [
    { date: "Dec 16, 2026", content: "Our paper \"ACRO: Actor–Critic Rollout Orchestration\" is accepted to ICLR 2027!", link: "/acro", linkText: "\"ACRO: Actor–Critic Rollout Orchestration\"" },
    { date: "Sep 2026", content: "Three papers accepted to NeurIPS 2026: Discriminative Score Function, Clean Data Can Still Carry Backdoors, and ManiFusion!", link: "", linkText: "" },
    { date: "Aug 28, 2026", content: "I received the Best Ph.D. Dissertation Award as the representative awardee of the SNU Graduate School of Convergence Science and Technology (1 recipient among 27 Ph.D. graduates).", link: "", linkText: "" },
    { date: "Jul 5, 2026", content: "I will be at ACL 2026 in San Diego, presenting our long paper \"Unlocking the Potential of Diffusion Language Models through Template Infilling\" as an oral presentation!", link: "/template-infilling", linkText: "\"Unlocking the Potential of Diffusion Language Models through Template Infilling\"" },
    { date: "Jun 5, 2026", content: "I will be at CVPR 2026 in Denver, presenting our \"CSF: Black-box Fingerprinting via Compositional Semantics for Text-to-Image Models\" paper!", link: "/csf", linkText: "\"CSF: Black-box Fingerprinting via Compositional Semantics for Text-to-Image Models\"" },
    { date: "May 2026", content: "I was selected as an ICML 2026 Gold Reviewer, recognizing top reviewers for this year's conference.", link: "https://icml.cc/Conferences/2026", linkText: "ICML 2026" },
    { date: "Apr 4, 2026", content: "Our paper \"Unlocking the Potential of Diffusion Language Models through Template Infilling\" is accepted to ACL 2026 as a long paper (oral presentation)!", link: "/template-infilling", linkText: "\"Unlocking the Potential of Diffusion Language Models through Template Infilling\"" },
    { date: "Feb 20, 2026", content: "Our paper \"CSF: Black-box Fingerprinting via Compositional Semantics for Text-to-Image Models\" is accepted to CVPR 2026!", link: "/csf", linkText: "\"CSF: Black-box Fingerprinting via Compositional Semantics for Text-to-Image Models\"" },
    { date: "Dec 2025", content: "I will be at NeurIPS 2025 in San Diego, presenting our \"Deep Edge Filter\" paper!", link: "https://arxiv.org/abs/2510.13865", linkText: "\"Deep Edge Filter\"" },
    { date: "Oct 2025", content: "New preprint \"Unlocking the Potential of Diffusion Language Models through Template Infilling\" is now on arXiv!", link: "/template-infilling", linkText: "\"Unlocking the Potential of Diffusion Language Models through Template Infilling\"" },
    { date: "Sep 2025", content: "Our paper \"Deep Edge Filter\" is accepted to NeurIPS 2025! (co-first author)", link: "https://arxiv.org/abs/2510.13865", linkText: "\"Deep Edge Filter\"" },
    { date: "Jul 2025", content: "Our paper \"What's Making That Sound Right Now? Video-centric Audio-Visual Localization\" is accepted to ICCV 2025!", link: "https://arxiv.org/abs/2507.04667", linkText: "\"What's Making That Sound Right Now? Video-centric Audio-Visual Localization\"" },
    { date: "Jun 2025", content: "Our paper \"The Role of Teacher Calibration in Knowledge Distillation\" is published in IEEE Access!", link: "https://arxiv.org/abs/2508.20224", linkText: "\"The Role of Teacher Calibration in Knowledge Distillation\"" },
    { date: "Dec 2024", content: "I will be at NeurIPS 2024 in Vancouver, presenting our \"Deep Support Vectors\" paper!", link: "/dsv", linkText: "\"Deep Support Vectors\"" },
    { date: "Sep 2024", content: "Our paper \"Deep Support Vectors\" is accepted to NeurIPS 2024!", link: "/dsv", linkText: "\"Deep Support Vectors\"" },
    { date: "Jul 2024", content: "Our paper \"Practical Dataset Distillation Based on Deep Support Vectors\" is presented at ECCV 2024 Workshop!", link: "https://arxiv.org/abs/2405.00348", linkText: "\"Practical Dataset Distillation Based on Deep Support Vectors\"" },
    { date: "Apr 2024", content: "Two workshop papers accepted to CVPR 2024 — \"Do Not Think About Pink Elephant!\" (co-first) and \"Coreset Selection for Object Detection\"!", link: "https://arxiv.org/abs/2404.15154", linkText: "\"Do Not Think About Pink Elephant!\"" },
    { date: "Feb 2024", content: "I will be at AAAI 2024 in Vancouver, presenting our \"Any-Way Meta Learning\" paper!", link: "https://arxiv.org/abs/2401.05097", linkText: "\"Any-Way Meta Learning\"" },
    { date: "Dec 2023", content: "Our paper \"Any-Way Meta Learning\" is accepted to AAAI 2024!", link: "https://arxiv.org/abs/2401.05097", linkText: "\"Any-Way Meta Learning\"" },
    { date: "Dec 2023", content: "I will be at NeurIPS 2023 in New Orleans, presenting our SHOT paper!", link: "https://arxiv.org/abs/2310.02751", linkText: "SHOT" },
    { date: "Sep 2023", content: "Our paper \"SHOT: Suppressing the Hessian along the Optimization Trajectory\" is accepted to NeurIPS 2023!", link: "https://arxiv.org/abs/2310.02751", linkText: "\"SHOT: Suppressing the Hessian along the Optimization Trajectory\"" },
];

export const PUBLICATIONS: PublicationSection[] = [
    {
        "section": "Preprint",
        "color": "slate",
        "items": [
            {
                "title": "PSC-Gen: Physical Sequence Conditioning for Video Generation via Agentic Visual Planning",
                "authors": [
                    "Wonsik Shin",
                    "Jinju Jang",
                    "Junhoo Lee",
                    "Yeonjin Chang",
                    "Jimyeong Kim",
                    "Nojun Kwak"
                ],
                "venue": "arXiv preprint arXiv:2611.28756",
                "year": "2026",
                "category": "Generative Models",
                "subTag": "",
                "tldr": "",
                "paperLink": "https://arxiv.org/abs/2611.28756",
                "projectLink": "https://ceteris11.github.io/PSC-Gen/"
            },
            {
                "title": "Policy-Aligned Predictive Verification for Adaptive VLA Action-Chunk Execution",
                "authors": [
                    "Minkyu Kim",
                    "Junhoo Lee",
                    "Seungyeon Kim",
                    "Suhyun Jeon",
                    "Baekseung Kim",
                    "Donghoon Han",
                    "Nojun Kwak"
                ],
                "venue": "arXiv preprint arXiv:2610.21434",
                "year": "2026",
                "category": "Robotics",
                "subTag": "",
                "tldr": "",
                "paperLink": "https://arxiv.org/abs/2610.21434"
            },
            {
                "title": "Complementary Future Token Pruning for World Action Models",
                "authors": [
                    "Baekseung Kim",
                    "Junhoo Lee",
                    "Sohyeon Hong",
                    "Suhyun Jeon",
                    "Minkyu Kim",
                    "Seungyeon Kim",
                    "Donghoon Han",
                    "Nojun Kwak"
                ],
                "venue": "arXiv preprint arXiv:2610.19957",
                "year": "2026",
                "category": "Robotics",
                "subTag": "",
                "tldr": "",
                "paperLink": "https://arxiv.org/abs/2610.19957"
            },
            {
                "title": "N-Gram Memories at Two Bits: Quantizing Lookup Tables in Large Language Models",
                "authors": [
                    "Donghoon Han",
                    "Minseop Jung",
                    "Dong Woo Kwak",
                    "SeungJae Lee",
                    "Junhoo Lee"
                ],
                "venue": "arXiv preprint arXiv:2610.21810",
                "year": "2026",
                "category": "Large Language Models",
                "subTag": "",
                "tldr": "",
                "paperLink": "https://arxiv.org/abs/2610.21810"
            },
            {
                "title": "RobotUse: Allocating Computation, Context, and Decisions",
                "authors": [
                    "Junhoo Lee",
                    "Injun Baek",
                    "Seungyeon Kim",
                    "Suhyun Jeon",
                    "Minkyu Kim",
                    "Baekseung Kim",
                    "Nojun Kwak"
                ],
                "venue": "arXiv preprint arXiv:2610.04929",
                "year": "2026",
                "category": "Robotics",
                "subTag": "",
                "tldr": "",
                "paperLink": "https://arxiv.org/abs/2610.04929",
                "projectLink": "https://robotuse-team.github.io/"
            },
            {
                "title": "Recursive Harness Distillation across Agents for Robot Manipulation",
                "authors": [
                    "Seungyeon Kim",
                    "Junhoo Lee",
                    "Minkyu Kim",
                    "Baekseung Kim",
                    "Nojun Kwak"
                ],
                "venue": "arXiv preprint arXiv:2609.33378",
                "year": "2026",
                "category": "Robotics",
                "subTag": "",
                "tldr": "",
                "paperLink": "https://arxiv.org/abs/2609.33378"
            },
            {
                "title": "LandingAgent: A Reference-Annotated Dataset and Agentic Generation Framework for Landing Pages",
                "authors": [
                    "Injun Baek",
                    "HyeongSeok Lee",
                    "Yearim Kim",
                    "Junhoo Lee",
                    "Nojun Kwak"
                ],
                "venue": "arXiv preprint arXiv:2608.27902",
                "year": "2026",
                "category": "Agents",
                "subTag": "",
                "tldr": "",
                "paperLink": "https://arxiv.org/abs/2608.27902"
            }
        ]
    },
    {
        "section": "Main Conference",
        "color": "blue",
        "note": "(First Author / Co-first *)",
        "items": [
            {
                "title": "ACRO: Actor–Critic Rollout Orchestration",
                "authors": [
                    "Junhoo Lee",
                    "Seungyeon Kim",
                    "Baekseung Kim",
                    "Minkyu Kim",
                    "Suhyun Jeon",
                    "Jimyeong Kim",
                    "Nojun Kwak"
                ],
                "venue": "The International Conference on Learning Representations (ICLR)",
                "year": "2027",
                "gameLink": "/play/acro",
                "projectLink": "https://junhoo.me/acro",
                "paperLink": "https://junhoo.me/acro/assets/paper/acro-preprint.pdf",
                "codeLink": "https://github.com/JunHoo-Lee/ACRO",
                "category": "Robotics",
                "subTag": "",
                "tldr": ""
            },
            {
                "title": "Discriminative Score Function: Turning Pretrained Models into Functional Generative Priors",
                "projectLink": "/dsf",
                "gameLink": "/play/dsf",
                "paperLink": "/dsf/assets/dsf-paper.pdf",
                "authors": [
                    "Junhoo Lee",
                    "Hyeonjin Kim",
                    "Sangbum Han",
                    "Nojun Kwak"
                ],
                "venue": "The Conference on Neural Information Processing Systems (NeurIPS)",
                "year": "2026",
                "category": "Generative Models",
                "subTag": "",
                "tldr": ""
            },
            {
                "title": "Clean Data Can Still Carry Backdoors: Support-Persistent Backdoors for Model Reuse",
                "projectLink": "/backdoor",
                "gameLink": "/play/backdoor",
                "paperLink": "/backdoor/assets/backdoor-paper.pdf",
                "authors": [
                    "Junhoo Lee*",
                    "Baekseung Kim*",
                    "Seungyeon Kim",
                    "Nojun Kwak"
                ],
                "venue": "The Conference on Neural Information Processing Systems (NeurIPS)",
                "year": "2026",
                "category": "Model Security",
                "subTag": "",
                "tldr": ""
            },
            {
                "title": "ManiFusion: Unlocking High-Throughput Generation via Superposition in Manifold Space",
                "authors": [
                    "Minkyu Kim",
                    "Baekseung Kim",
                    "Junhoo Lee",
                    "Jangho Kim",
                    "Nojun Kwak"
                ],
                "venue": "The Conference on Neural Information Processing Systems (NeurIPS)",
                "year": "2026",
                "paperLink": "https://arxiv.org/abs/2610.21433",
                "category": "Generative Models",
                "subTag": "",
                "tldr": ""
            },
            {
                "title": "Unlocking the Potential of Diffusion Language Models through Template Infilling",
                "authors": [
                    "Junhoo Lee",
                    "Seungyeon Kim",
                    "Nojun Kwak"
                ],
                "venue": "Annual Meeting of the Association for Computational Linguistics (ACL)",
                "year": "2026",
                "projectLink": "/template-infilling",
                "paperLink": "/template-infilling/template-infilling-paper.pdf",
                "codeLink": "https://github.com/JunHoo-Lee/Template-Infilling",
                "presentation": "Long Paper · Oral Presentation",
                "category": "Large Language Models",
                "subTag": "Long Paper, Oral Presentation",
                "tldr": "Template Infilling places structural anchors throughout a response before filling masked segments."
            },
            {
                "title": "CSF: Black-box Fingerprinting via Compositional Semantics for Text-to-Image Models",
                "authors": [
                    "Junhoo Lee",
                    "Mijin Koo",
                    "Nojun Kwak"
                ],
                "venue": "The IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)",
                "year": "2026",
                "projectLink": "/csf",
                "paperLink": "/csf/csf-paper.pdf",
                "codeLink": "https://github.com/JunHoo-Lee/csf-t2i-fingerprinting",
                "category": "Generative Models",
                "subTag": "Query-Only Attribution",
                "tldr": "A problem-first project page for black-box lineage attribution of fine-tuned text-to-image APIs using compositional semantic fingerprints.",
                "link": "/csf"
            },
            {
                "title": "Deep Edge Filter: Return of the Human-Crafted Layer in Deep Learning",
                "authors": [
                    "Dongkwan Lee*",
                    "Junhoo Lee*",
                    "Nojun Kwak"
                ],
                "venue": "The Conference on Neural Information Processing Systems (NeurIPS)",
                "year": "2025",
                "link": "https://arxiv.org/abs/2510.13865",
                "category": "Learning Theory",
                "subTag": "Representation Analysis",
                "tldr": "Just as humans perceive edges (high-frequency) as core components, deep features in neural networks exhibit the same tendency."
            },
            {
                "title": "What's Making That Sound Right Now? Video-centric Audio-Visual Localization",
                "authors": [
                    "Hahyeon Choi",
                    "Junhoo Lee",
                    "Nojun Kwak"
                ],
                "venue": "The IEEE/CVF International Conference on Computer Vision (ICCV)",
                "year": "2025",
                "link": "https://arxiv.org/abs/2507.04667",
                "category": "Generative Models",
                "subTag": "Audio-Visual Localization",
                "tldr": "Video-centric audio-visual localization benchmark (AVATAR) with temporal dynamics."
            },
            {
                "title": "Deep Support Vectors",
                "authors": [
                    "Junhoo Lee",
                    "Hyunho Lee",
                    "Kyomin Hwang",
                    "Nojun Kwak"
                ],
                "venue": "The Conference on Neural Information Processing Systems (NeurIPS)",
                "year": "2024",
                "projectLink": "/dsv",
                "paperLink": "https://arxiv.org/abs/2403.17329",
                "codeLink": "https://github.com/JunHoo-Lee/Neurips24_DeepSupportVectors",
                "category": "Learning Theory",
                "subTag": "Isometry",
                "tldr": "Deep learning has support vectors just like SVMs.",
                "link": "/dsv"
            },
            {
                "title": "Any-Way Meta Learning",
                "authors": [
                    "Junhoo Lee",
                    "Yearim Kim",
                    "Hyunho Lee",
                    "Nojun Kwak"
                ],
                "venue": "The AAAI Conference on Artificial Intelligence (AAAI)",
                "year": "2024",
                "projectLink": "/any-way-meta-learning",
                "paperLink": "https://arxiv.org/abs/2401.05097",
                "category": "Meta-Learning",
                "subTag": "Few-Shot Learning",
                "tldr": "Breaking fixed N-way constraint in meta-learning by exploiting label equivalence from episodic task sampling.",
                "link": "https://arxiv.org/abs/2401.05097"
            },
            {
                "title": "SHOT: Suppressing the Hessian along the Optimization Trajectory for Gradient-Based Meta-Learning",
                "authors": [
                    "Junhoo Lee",
                    "Jayeon Yoo",
                    "Nojun Kwak"
                ],
                "venue": "The Conference on Neural Information Processing Systems (NeurIPS)",
                "year": "2023",
                "projectLink": "/shot",
                "paperLink": "https://arxiv.org/abs/2310.02751",
                "category": "Meta-Learning",
                "subTag": "Optimization",
                "tldr": "The key to meta-learning adaptation is flattening the learning trajectory.",
                "link": "https://arxiv.org/abs/2310.02751"
            }
        ]
    },
    {
        "section": "Workshop",
        "color": "teal",
        "items": [
            {
                "title": "3DROID: A Renderable 3D Gaussian Dataset with Measured Per-Scene Reliability",
                "authors": [
                    "Wonguen Cho",
                    "Junhoo Lee",
                    "Nojun Kwak"
                ],
                "venue": "The 1st Workshop on Physical World AI: Geometry, Characteristics, and Multimodal Sensing at the Conference on Neural Information Processing Systems (NeurIPS)",
                "year": "2026",
                "category": "Robotics",
                "subTag": "",
                "tldr": "",
                "paperLink": "https://arxiv.org/abs/2610.01744"
            },
            {
                "title": "Completion Aware Guidance for World Action Models",
                "authors": [
                    "Seungyeon Kim",
                    "Junhoo Lee",
                    "Baekseung Kim",
                    "Minkyu Kim",
                    "Nojun Kwak"
                ],
                "venue": "Robotics World Modeling Workshop at the Conference on Neural Information Processing Systems (NeurIPS)",
                "year": "2026",
                "category": "Robotics",
                "subTag": "",
                "tldr": "",
                "paperLink": "https://openreview.net/forum?id=VgfaOELumv"
            },
            {
                "title": "Point-to-Point: Sparse Motion Guidance for Controllable Video Editing",
                "authors": [
                    "Yeji Song",
                    "Jaehyun Lee",
                    "Mijin Koo",
                    "Junhoo Lee",
                    "Nojun Kwak"
                ],
                "venue": "The 4th AI for Visual Arts Workshop at the European Conference on Computer Vision (AI4VA, ECCV Workshops)",
                "year": "2026",
                "paperLink": "https://arxiv.org/abs/2511.18277",
                "category": "Generative Models",
                "subTag": "",
                "tldr": ""
            },
            {
                "title": "Do Not Think About Pink Elephant!",
                "authors": [
                    "Kyomin Hwang*",
                    "Suyoung Kim*",
                    "Junhoo Lee*",
                    "Nojun Kwak"
                ],
                "venue": "The IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops (CVPR Workshops, Responsible Generative AI)",
                "year": "2024",
                "link": "https://arxiv.org/abs/2404.15154",
                "category": "Generative Models",
                "subTag": "Safety",
                "tldr": "First discovery that negation doesn't work in large models — telling them not to generate something makes them generate it."
            },
            {
                "title": "Coreset Selection for Object Detection",
                "authors": [
                    "Hojun Lee",
                    "Suyoung Kim",
                    "Junhoo Lee",
                    "Jaeyoung Yoo",
                    "Nojun Kwak"
                ],
                "venue": "The IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops (CVPR Workshops, Dataset Distillation)",
                "year": "2024",
                "link": "https://openaccess.thecvf.com/content/CVPR2024W/",
                "category": "Data Efficiency",
                "subTag": "Dataset Pruning",
                "tldr": "Efficient coreset selection method specifically designed for object detection tasks."
            },
            {
                "title": "Practical Dataset Distillation Based on Deep Support Vectors",
                "authors": [
                    "Hyunho Lee",
                    "Junhoo Lee",
                    "Nojun Kwak"
                ],
                "venue": "The European Conference on Computer Vision Workshops (ECCV Workshops, Dataset Distillation Challenge)",
                "year": "2024",
                "link": "https://arxiv.org/abs/2405.00348",
                "category": "Data Efficiency",
                "subTag": "Dataset Distillation",
                "tldr": "Applying DeepKKT loss for dataset distillation when only partial data is accessible."
            }
        ]
    },
    {
        "section": "Journal",
        "color": "indigo",
        "items": [
            {
                "title": "End-to-End Multi-Entity Customization",
                "authors": [
                    "Wonhark Park*",
                    "Jaehyun Lee*",
                    "Wonsik Shin",
                    "Junhoo Lee",
                    "Nojun Kwak"
                ],
                "venue": "IET Image Processing",
                "year": "2026",
                "category": "Generative Models",
                "subTag": "",
                "tldr": ""
            },
            {
                "title": "Layerwise-Priority-Based Gradient Adjustment for Few-Shot Learning",
                "authors": [
                    "Jangho Kim",
                    "Junhoo Lee",
                    "Donghoon Han",
                    "Nojun Kwak"
                ],
                "venue": "Expert Systems with Applications",
                "year": "2025",
                "paperLink": "https://doi.org/10.1016/j.eswa.2025.127053",
                "category": "Meta-Learning",
                "subTag": "",
                "tldr": ""
            },
            {
                "title": "The Role of Teacher Calibration in Knowledge Distillation",
                "authors": [
                    "Suyoung Kim",
                    "Seonguk Park",
                    "Junhoo Lee",
                    "Nojun Kwak"
                ],
                "venue": "IEEE Access",
                "year": "2025",
                "link": "https://arxiv.org/abs/2508.20224",
                "category": "Knowledge Distillation",
                "subTag": "Calibration",
                "tldr": "Teacher's calibration error strongly correlates with student accuracy — well-calibrated teachers transfer knowledge better."
            }
        ]
    }
];

export const SELECTED_PUBLICATIONS = PUBLICATIONS.find((section) => section.section === "Main Conference")!.items;

export const AWARDS = [
    {
        "year": "2026",
        "title": "NeurIPS Top Reviewer"
    },
    {
        "year": "2026",
        "title": "Best Ph.D. Dissertation Award",
        "detail": "GSCT, Seoul National University · 1 recipient among 27 Ph.D. graduates"
    },
    {
        "year": "2026",
        "title": "InnoCore Fellowship"
    },
    {
        "year": "2026",
        "title": "ICML Gold Reviewer"
    },
    {
        "year": "2023",
        "title": "BK21 Future Innovation Talent Bronze Prize",
        "amount": "USD 1,000"
    },
    {
        "year": "2023",
        "title": "BK21 Outstanding Research Talent Fellowship",
        "amount": "USD 3,500"
    },
    {
        "year": "2022",
        "title": "Yulchon AI Star Scholarship",
        "amount": "USD 8,000"
    },
    {
        "year": "2021",
        "title": "3rd Place, SNU FastMRI Challenge (out of 107 teams)",
        "amount": "USD 3,000"
    },
    {
        "year": "2021",
        "title": "Kwanak Scholarship",
        "amount": "full funded"
    },
    {
        "year": "2017-2018",
        "title": "National Science and Engineering Scholarship",
        "amount": "full funded"
    }
];

export const ACADEMIC_SERVICE = [
    {
        "role": "Top Reviewer",
        "venue": "NeurIPS",
        "year": "2026"
    },
    {
        "role": "Gold Reviewer",
        "venue": "ICML",
        "year": "2026"
    },
    {
        "role": "Reviewer",
        "venue": "CVPR",
        "year": "2025, 2026"
    },
    {
        "role": "Reviewer",
        "venue": "ICLR",
        "year": "2025, 2026"
    },
    {
        "role": "Reviewer",
        "venue": "NeurIPS",
        "year": "2024, 2025, 2026"
    },
    {
        "role": "Reviewer",
        "venue": "ICCV",
        "year": "2025"
    }
];

export const SELECTED_HONORS = [
    AWARDS[1],
    AWARDS[2],
    AWARDS[3],
];
