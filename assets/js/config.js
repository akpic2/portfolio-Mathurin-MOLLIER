/**
 * Configuration centralisee des projets
 * Portfolio V2 - Mathurin
 */

const PROJECTS = [
	{
		id: 'project-1',
		title: 'Dream Events',
		subtitle: 'Landing page editoriale evenementielle',
		shortDescription: 'Landing page premium pour une agence evenementielle, orientee lisibilite et impact visuel.',
		description: 'Conception d une interface one-page claire, avec hierarchy de contenu et identite visuelle coherente.',
		cubeInfo: {
			overview: 'Page vitrine premium pour presenter une offre evenementielle avec une narration visuelle simple.',
			scope: 'Direction artistique, structuration des sections et integration frontend responsive.',
			highlights: ['Hero editorial', 'Navigation fluide', 'Mise en page adaptative'],
			stack: 'HTML / CSS',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/exo-dream-events.png',
			thumbnail: './assets/img/exo-dream-events.png'
		},
		longDescription: 'Projet axe sur la qualite de presentation: structure semantique, rythme de lecture et coherence graphique.',
		technologies: [
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/exo-dream-events.png', alt: 'Dream Events' }
		],
			links: {
				live: 'https://exo-css-mariage.vercel.app/',
				code: ''
			},
		metadata: {
			date: '2024-01-15',
			featured: true,
			category: 'Frontend',
			status: 'Acheve'
		}
	},
	{
		id: 'project-2',
		title: 'TravelCorp Layout',
		subtitle: 'Composition orientee Flexbox',
		shortDescription: 'Prototype de page de voyage centre sur la construction de layout et l alignement visuel.',
		description: 'Mise en place d un systeme de layout avec Flexbox pour organiser le contenu de maniere robuste.',
		cubeInfo: {
			overview: 'Prototype frontend pour structurer une page destination avec une logique de blocs claire.',
			scope: 'Architecture de layout, gestion des axes Flexbox et adaptation a differents formats.',
			highlights: ['Grid de sections', 'Composants alignes', 'Base responsive'],
			stack: 'HTML / CSS / Flexbox',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/mon-premier-projet.png',
			thumbnail: './assets/img/mon-premier-projet.png'
		},
		longDescription: 'Projet focalise sur la coherence de mise en page et la clarté de lecture.',
		technologies: [
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' },
			{ name: 'Flexbox', category: 'Layout' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/mon-premier-projet.png', alt: 'TravelCorp Layout' }
		],
			links: {
				live: 'https://exo-travelcorp.vercel.app/',
				code: ''
			},
		metadata: {
			date: '2024-01-10',
			featured: false,
			category: 'Frontend',
			status: 'Acheve'
		}
	},
	{
		id: 'project-3',
		title: 'Rainbow Photo',
		subtitle: 'Interface visuelle et formulaire',
		shortDescription: 'Site vitrine photo avec travail sur fonds visuels, contraste et interface de formulaire.',
		description: 'Conception multi-pages pour presenter un univers editorial photo et un formulaire de contact stylise.',
		cubeInfo: {
			overview: 'Experience visuelle photo avec attention a la lisibilite du contenu et des interactions.',
			scope: 'Traitement des backgrounds, hierarchy typographique et UI formulaire.',
			highlights: ['Background immersif', 'Formulaire integre', 'Navigation multi-pages'],
			stack: 'HTML / CSS',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/rainbow-photo.png',
			thumbnail: './assets/img/rainbow-photo.png'
		},
		longDescription: 'Projet oriente direction visuelle, composition et coherence de parcours.',
		technologies: [
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' },
			{ name: 'Forms', category: 'UI' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/rainbow-photo.png', alt: 'Rainbow Photo' }
		],
			links: {
				live: 'https://tp-css-rainbow-photo.vercel.app/',
				code: ''
			},
		metadata: {
			date: '2024-01-20',
			featured: false,
			category: 'Frontend',
			status: 'Acheve'
		}
	},
	{
		id: 'project-4',
		title: 'Star Wars Experience',
		subtitle: 'Interface guidee par le mouvement',
		shortDescription: 'Interface thematique basee sur les effets CSS et la dynamique de transition.',
		description: 'Exploration d une direction visuelle immersive avec animations et transformations CSS.',
		cubeInfo: {
			overview: 'Projet de presentation thematique avec une forte composante motion design.',
			scope: 'Animation CSS, transitions d etat et composition graphique.',
			highlights: ['Transitions fluides', 'Animations contextuelles', 'Theme immersif'],
			stack: 'HTML / CSS / Animation',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/projet-starwars.png',
			thumbnail: './assets/img/projet-starwars.png'
		},
		longDescription: 'Projet centre sur le rendu visuel et la coherence des mouvements.',
		technologies: [
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' },
			{ name: 'Animations', category: 'Effects' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/projet-starwars.png', alt: 'Star Wars Experience' }
		],
			links: {
				live: 'https://repo3-blue.vercel.app/',
				code: ''
			},
		metadata: {
			date: '2024-02-01',
			featured: true,
			category: 'Frontend',
			status: 'Acheve'
		}
	},
	{
		id: 'project-5',
		title: 'DOM Product Gallery',
		subtitle: 'Interface produit interactive',
		shortDescription: 'Galerie produit interactive avec logique DOM et feedback utilisateur en temps reel.',
		description: 'Developpement d une interface dynamique: ajout d elements, controles et etat visuel.',
		cubeInfo: {
			overview: 'Interface de catalogue orientee interaction et manipulation dynamique des composants.',
			scope: 'Gestion des events UI, rendu DOM dynamique et logique de controle.',
			highlights: ['Ajout dynamique', 'Controles interactifs', 'Etat utilisateur lisible'],
			stack: 'HTML / CSS / JavaScript / DOM',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/manipulation-dom.png',
			thumbnail: './assets/img/manipulation-dom.png'
		},
		longDescription: 'Projet focalise sur l interactivite et la qualite d experience en front.',
		technologies: [
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' },
			{ name: 'JavaScript', category: 'Programming' },
			{ name: 'DOM', category: 'API' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/manipulation-dom.png', alt: 'DOM Product Gallery' }
		],
			links: {
				live: 'https://galerie-de-produit-dom.vercel.app/',
				code: ''
			},
		metadata: {
			date: '2024-02-15',
			featured: true,
			category: 'Full Stack',
			status: 'Acheve'
		}
	},
	{
		id: 'project-6',
		title: 'Modal Library',
		subtitle: 'Interactions pilotees par les evenements',
		shortDescription: 'Systeme de modales pour presenter du contenu detaille dans un parcours fluide.',
		description: 'Implementation d une UX basee sur la gestion d evenements clavier et souris.',
		cubeInfo: {
			overview: 'Experience de consultation de contenu via modales et transitions d etat.',
			scope: 'Gestion d events, ouverture/fermeture contextuelle et lisibilite UX.',
			highlights: ['Systeme de modales', 'Support clavier', 'Parcours fluide'],
			stack: 'HTML / CSS / JavaScript',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/exo-modal-js.png',
			thumbnail: './assets/img/exo-modal-js.png'
		},
		longDescription: 'Projet centre sur l orchestration d interactions et la nettete de l interface.',
		technologies: [
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' },
			{ name: 'JavaScript', category: 'Programming' },
			{ name: 'Events', category: 'API' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/exo-modal-js.png', alt: 'Modal Library' }
		],
			links: {
				live: 'https://exo-modal-js.vercel.app/',
				code: ''
			},
		metadata: {
			date: '2024-02-28',
			featured: false,
			category: 'Frontend',
			status: 'Acheve'
		}
	},
	{
		id: 'project-7',
		title: 'Foodtruck Web',
		subtitle: 'Production collaborative',
		shortDescription: 'Projet de groupe: conception d un site complet avec workflow collaboratif.',
		description: 'Realisation collective d un site vitrine avec integration frontend et coordination Git.',
		cubeInfo: {
			overview: 'Plateforme web foodtruck developpee en equipe avec logique de production partagee.',
			scope: 'Coordination des taches, integration frontend et structuration du projet.',
			highlights: ['Workflow Git', 'Integration equipe', 'Livrable fonctionnel'],
			stack: 'HTML / CSS / JavaScript / Git',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/projet-foodtruck.png',
			thumbnail: './assets/img/projet-foodtruck.png'
		},
		longDescription: 'Projet collaboratif oriente livraison, coherence et qualite finale.',
		technologies: [
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' },
			{ name: 'JavaScript', category: 'Programming' },
			{ name: 'Git', category: 'Tools' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/projet-foodtruck.png', alt: 'Foodtruck Web' }
		],
			links: {
				live: 'https://food-truck2-n1rh.vercel.app/',
				code: ''
			},
		metadata: {
			date: '2024-03-15',
			featured: true,
			category: 'Full Stack',
			status: 'Acheve'
		}
	},
	{
		id: 'project-8',
		title: 'Flagle Infinite',
		subtitle: 'Jeu de devinette geographique',
		shortDescription: 'Jeu web inspire du concept Flagle avec mode infini, systeme d indices et difficulte ajustable.',
		description: 'Developpement d un jeu de devinette de pays base sur les drapeaux avec recherche dynamique et logique de progression.',
		cubeInfo: {
			overview: 'Experience ludique de culture generale centree sur l identification de pays a partir de drapeaux.',
			scope: 'Architecture modulaire JavaScript, gestion d etat de partie, UI de recherche et systeme d indices.',
			highlights: ['Mode infini', 'Niveaux de difficulte', 'Indices interactifs'],
			stack: 'HTML / CSS / JavaScript',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/flagle.png',
			thumbnail: './assets/img/flagle.png'
		},
		longDescription: 'Projet personnel axe sur la logique de jeu, la modularite du code frontend et la fluidite de l interface utilisateur.',
		technologies: [
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' },
			{ name: 'JavaScript', category: 'Programming' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/flagle.png', alt: 'Flagle Infinite' }
		],
		links: {
			live: '',
			code: ''
		},
		metadata: {
			date: '2024-04-10',
			featured: true,
			category: 'Frontend',
			status: 'Acheve'
		}
	},
	{
		id: 'project-9',
		title: 'Sujet Etudiant PizHut',
		subtitle: 'Parcours commande en 3 etapes',
		shortDescription: 'Mini application PHP de commande de pizza avec progression en plusieurs etapes et recap final.',
		description: 'Workflow complet avec sessions, choix utilisateur, recapitulatif de commande et calcul dynamique du prix.',
		cubeInfo: {
			overview: 'Projet fil rouge PHP structure comme un parcours utilisateur de commande.',
			scope: 'Gestion de session, formulaires multi-pages, validation des champs et rendu final des donnees.',
			highlights: ['Multi-etapes', 'Session PHP', 'Calcul total commande'],
			stack: 'PHP / HTML / CSS',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/projet-foodtruck.png',
			thumbnail: './assets/img/projet-foodtruck.png'
		},
		longDescription: 'Projet academique complet qui assemble les notions de formulaires, sessions et logique metier dans un parcours realiste.',
		technologies: [
			{ name: 'PHP', category: 'Backend' },
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' },
			{ name: 'Sessions', category: 'State' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/projet-foodtruck.png', alt: 'Sujet Etudiant PizHut' }
		],
		links: {
			live: '',
			code: ''
		},
		metadata: {
			date: '2024-05-05',
			featured: true,
			category: 'Backend',
			status: 'Acheve'
		}
	},
		{
			id: 'project-10',
			title: 'Formulaire Ultime PHP',
			subtitle: 'Validation + session + cookie + historique',
		shortDescription: 'Formulaire complet rassemblant les notions vues en cours PHP avec sauvegarde en fichier texte.',
		description: 'Saisie utilisateur avec validation serveur, persistance session, preference langue en cookie et historique des soumissions.',
		cubeInfo: {
			overview: 'Projet de synthese des notions formulaire cote serveur en PHP.',
			scope: 'Validation, sanitization, session, cookie, ecriture/lecture de fichier texte et pages de confirmation.',
			highlights: ['Validation serveur', 'Cookie langue', 'Historique des donnees'],
			stack: 'PHP / HTML / CSS / Fichier texte',
			status: 'Acheve'
		},
		cubeContent: {
			faceImage: './assets/img/exo-modal-js.png',
			thumbnail: './assets/img/exo-modal-js.png'
		},
		longDescription: 'Nouveau formulaire complet cree pour centraliser les fonctionnalites vues en cours sans ajouter de notions hors programme.',
		technologies: [
			{ name: 'PHP', category: 'Backend' },
			{ name: 'HTML', category: 'Frontend' },
			{ name: 'CSS', category: 'Styling' },
			{ name: 'Cookies', category: 'State' },
			{ name: 'Sessions', category: 'State' }
		],
		gallery: [
			{ type: 'image', src: './assets/img/exo-modal-js.png', alt: 'Formulaire Ultime PHP' }
		],
		links: {
			live: '',
			code: ''
		},
			metadata: {
				date: '2024-05-10',
				featured: true,
				category: 'Backend',
				status: 'Acheve'
			}
		},
		{
			id: 'project-11',
			title: 'Portfolio V2',
			subtitle: 'Experience 3D interactive',
			shortDescription: 'Portfolio personnel avec navigation 3D par cubes, exploration des faces au scroll et direction visuelle sur mesure.',
			description: 'Conception d une experience immersive avec Three.js, animations progressives, et interface orientee presentation de projets.',
			cubeInfo: {
				overview: 'Portfolio nouvelle generation centre sur l interaction, la lisibilite et une identite visuelle forte.',
				scope: 'Architecture front, scene 3D, integration des projets et optimisation des transitions utilisateur.',
				highlights: ['Navigation 3D', 'Interactions fluides', 'UI personnalisee'],
				stack: 'HTML / CSS / JavaScript / Three.js',
				status: 'En cours'
			},
			cubeContent: {
				faceImage: './assets/img/exo-dream-events.png',
				thumbnail: './assets/img/exo-dream-events.png'
			},
			longDescription: 'Projet principal de portfolio pour presenter mes realisations dans une experience interactive, avec un systeme de cubes explorables et un rendu visuel travaille.',
			technologies: [
				{ name: 'HTML', category: 'Frontend' },
				{ name: 'CSS', category: 'Styling' },
				{ name: 'JavaScript', category: 'Programming' },
				{ name: 'Three.js', category: '3D' }
			],
			gallery: [
				{ type: 'image', src: './assets/img/exo-dream-events.png', alt: 'Portfolio V2' }
			],
			links: {
				live: 'https://flagle-infini.vercel.app/',
				code: ''
			},
			metadata: {
				date: '2026-04-02',
				featured: true,
				category: 'Frontend',
				status: 'En cours'
			}
		},
		{
			id: 'project-12',
			title: 'Pulpe',
			subtitle: 'Identite visuelle packaging',
			shortDescription: 'Creation de visuels produit pour une boisson Pulpe avec declinaisons saveurs et rendu packaging.',
			description: 'Travail de design graphique autour de bouteilles, composition visuelle, variation colorielle par parfum et coherence de marque.',
			cubeInfo: {
				overview: 'Projet de direction artistique pour un concept de boisson avec univers visuel frais et identifiable.',
				scope: 'Conception des mockups, choix typographiques, harmonisation des couleurs et preparation des assets graphiques.',
				highlights: ['Mockup bouteille', 'Declinaisons saveurs', 'Identite produit'],
				stack: 'Photoshop / Design graphique',
				status: 'Acheve'
			},
			cubeContent: {
				faceImage: './assets/img/pulpe-mangue.png',
				thumbnail: './assets/img/pulpe-mangue.png'
			},
			longDescription: 'Projet personnel de packaging pour la marque Pulpe avec plusieurs variantes visuelles, centrees sur l impact en rayon et la lisibilite de la marque.',
			technologies: [
				{ name: 'Photoshop', category: 'Design' },
				{ name: 'Mockup', category: 'Branding' },
				{ name: 'Packaging', category: 'Direction Artistique' }
			],
			gallery: [
				{ type: 'image', src: './assets/img/pulpe-mangue.png', alt: 'Pulpe Mangue' },
				{ type: 'image', src: './assets/img/pulpe-framboise.png', alt: 'Pulpe Framboise' }
			],
			links: {
				live: '',
				code: ''
			},
			metadata: {
				date: '2026-04-02',
				featured: true,
				category: 'Design',
				status: 'Acheve'
			}
		},
		{
			id: 'project-13',
			title: 'Affiche Exo',
			subtitle: 'Projet design print',
			shortDescription: 'Creation d une affiche graphique avec travail de composition, hierarchie visuelle et impact editorial.',
			description: 'Projet de design centre sur la lisibilite, la mise en page et la direction artistique pour un rendu affiche.',
			cubeInfo: {
				overview: 'Conception d une affiche avec approche DA, choix typographiques et equilibre des elements visuels.',
				scope: 'Composition graphique, traitement visuel, contrastes et mise en forme pour un support affiche.',
				highlights: ['Direction artistique', 'Mise en page', 'Travail typographique'],
				stack: 'Photoshop / Design graphique',
				status: 'Acheve'
			},
			cubeContent: {
				faceImage: './assets/img/affiche_exo.png',
				thumbnail: './assets/img/affiche_exo.png'
			},
			longDescription: 'Projet design d affiche realise sous Photoshop, avec un focus sur la structure visuelle et l impact de lecture.',
			technologies: [
				{ name: 'Photoshop', category: 'Design' },
				{ name: 'Typography', category: 'Direction Artistique' },
				{ name: 'Print Design', category: 'Graphisme' }
			],
			gallery: [
				{ type: 'image', src: './assets/img/affiche_exo.png', alt: 'Affiche Exo' }
			],
			links: {
				live: '',
				code: ''
			},
			metadata: {
				date: '2026-04-02',
				featured: true,
				category: 'Design',
				status: 'Acheve'
			}
		},
		{
			id: 'project-14',
			title: 'Fable InDesign',
			subtitle: 'Mise en page editoriale',
			shortDescription: 'Projet de composition editoriale realise sous InDesign autour d une fable, avec travail typographique et rythme de lecture.',
			description: 'Conception d une mise en page print avec hierarchie visuelle, grille de composition et coherence typographique.',
			cubeInfo: {
				overview: 'Projet design editorial centre sur la lisibilite du texte et l equilibre visuel de la page.',
				scope: 'Mise en page, choix de styles de paragraphes, gestion des marges et structuration du contenu.',
				highlights: ['Composition editoriale', 'Travail typographique', 'Support print'],
				stack: 'InDesign / Design editorial',
				status: 'Acheve'
			},
			cubeContent: {},
			longDescription: 'Exercice de design editorial avec Adobe InDesign pour construire une mise en page claire, harmonieuse et adaptee a la lecture longue.',
			technologies: [
				{ name: 'InDesign', category: 'Design' },
				{ name: 'Typography', category: 'Direction Artistique' },
				{ name: 'Editorial Layout', category: 'Print' }
			],
			gallery: [],
			links: {
				live: './assets/img/fable-indesign.pdf',
				code: '',
				downloadName: 'Mathurin_devoir_fable_indesign.pdf'
			},
			metadata: {
				date: '2026-04-02',
				featured: true,
				category: 'Design',
				status: 'Acheve'
			}
		},
		{
			id: 'project-15',
			title: 'Culture & Co',
			subtitle: 'Design de site web culturel',
			shortDescription: 'Concept de plateforme web pour promouvoir la culture locale avec une interface immersive et des acces rapides aux contenus.',
			description: 'Projet UX/UI de site culturel avec hero visuel fort, navigation claire et parcours de lecture pense pour consulter des informations facilement.',
			cubeInfo: {
				overview: 'Site vitrine culturel qui rassemble agenda, contenus editoriaux et exploration thematique dans une interface engageante.',
				scope: 'Direction artistique, conception des ecrans, hierarchie de contenu et structuration de la navigation principale.',
				highlights: ['Hero immersif', 'Agenda culturel', 'Articles & critiques'],
				stack: 'Figma / UI Design / Web Design',
				status: 'Acheve'
			},
			cubeContent: {
				faceImage: './assets/img/culture1.png',
				thumbnail: './assets/img/culture1.png'
			},
			longDescription: 'Culture & Co est un projet de design web centre sur la mise en avant de la culture locale, avec un univers graphique expressif, des CTA visibles et une navigation orientee consultation de contenus culturels.',
			technologies: [
				{ name: 'Figma', category: 'Design' },
				{ name: 'UI Design', category: 'Direction Artistique' },
				{ name: 'UX', category: 'Experience' }
			],
			gallery: [
				{ type: 'image', src: './assets/img/culture1.png', alt: 'Culture & Co - Ecran 1' },
				{ type: 'image', src: './assets/img/culture2.png', alt: 'Culture & Co - Ecran 2' }
			],
			links: {
				live: 'https://crust-kinder-04444838.figma.site/',
				code: ''
			},
			metadata: {
				date: '2026-04-02',
				featured: true,
				category: 'Design',
				status: 'Acheve'
			}
		}
	];

function getProjectById(id) {
	return PROJECTS.find((project) => project.id === id);
}

function getFeaturedProjects() {
	return PROJECTS.filter((project) => project.metadata.featured);
}

function getProjectsByCategory(category) {
	return PROJECTS.filter((project) => project.metadata.category === category);
}

window.PROJECTS = PROJECTS;
window.getProjectById = getProjectById;
window.getFeaturedProjects = getFeaturedProjects;
window.getProjectsByCategory = getProjectsByCategory;
