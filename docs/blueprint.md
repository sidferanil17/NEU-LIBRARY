# **App Name**: EduTap Gateway

## Core Features:

- Tap ID Login Simulation: Users enter their Student Number ('Tap ID') to simulate an RFID terminal login.
- Student Data Retrieval: Automatically fetches and displays the user's name and college from a 'students' collection in Firestore based on their Student Number.
- Institutional Email Lock: Restricts Google sign-in functionality to only allow accounts ending in '@neu.edu.ph', ensuring institutional authentication.
- Purpose Selection Interface: Presents specific options for user activity ('Reading books', 'Research in thesis', 'Use of computer', 'Doing assignments') for selection.
- Personalized Welcome Message: A generative AI tool provides a brief, personalized welcome message or study tip based on the user's college after successful login.
- Tap Event Logging: Records each simulated 'tap' event, including student ID, selected purpose, and timestamp, into a Firestore collection.

## Style Guidelines:

- The visual design will adopt a light color scheme to convey a clean, accessible, and modern academic environment. The primary color will be a refined tech-blue, evoking stability and digital precision. Hex: #2699D9.
- The background color will be a very subtle, almost off-white shade derived from the primary hue, providing a soft and airy foundation. Hex: #E8F1F6.
- An accent color will be a contrasting but harmonious green-cyan, used to highlight interactive elements and provide visual interest. Hex: #1FA88A.
- Headline font: 'Space Grotesk' (sans-serif) for a modern, slightly tech-inspired look that captures the RFID simulation concept. Body font: 'Inter' (sans-serif) for clear readability across all informational and interactive elements.
- Utilize a set of modern, minimalist line icons to represent actions and categories like books, computers, and research, maintaining a clean and intuitive interface.
- The layout will feature a clean, intuitive structure with centered primary content areas. Clear input fields for Student ID, distinct buttons for actions, and a well-defined display area for student information will be prioritized for ease of use.
- Implement subtle transition animations for form submissions and screen changes, providing fluid user feedback for actions like a successful 'tap' or purpose selection.