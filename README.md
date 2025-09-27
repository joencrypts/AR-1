# Saraswati AR - SRM Institute

A beautiful Augmented Reality web application featuring Goddess Saraswati, built for SRM Institute of Science and Technology. This AR experience allows users to place and interact with a 3D model of Goddess Saraswati in their real-world environment.

## Features

- 🎯 **Real AR Experience**: Tap to place AR model on any flat surface
- 📱 **Mobile-First Design**: Optimized for mobile devices with touch controls
- 🎛️ **Interactive Controls**: Slider-based controls for size, distance, rotation, and height
- 🎨 **Beautiful UI**: Modern glassmorphism design with smooth animations
- 🔒 **Stable Positioning**: AR model locks to the detected plane without drifting
- 📸 **Photo Capture**: Take pictures of your AR experience
- 🔄 **Gesture Controls**: Pinch-to-zoom and drag-to-rotate functionality

## Technology Stack

- **Backend**: Flask (Python)
- **Frontend**: A-Frame, AR.js
- **3D Models**: GLB format with fallback geometry
- **Deployment**: Render.com
- **Mobile**: Touch-optimized with responsive design

## Live Demo

The application is deployed on Render and accessible at: [Your Render URL]

## Local Development

### Prerequisites

- Python 3.11+
- pip

### Installation

1. Clone the repository:
```bash
git clone https://github.com/joencrypts/AR-1.git
cd AR-1
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the application:
```bash
python app.py
```

4. Open your browser and navigate to `https://localhost:5005`

**Note**: HTTPS is required for camera access in AR applications.

## Usage

1. **Enter Your Name**: Input your name when prompted
2. **Point Camera**: Point your camera at a flat surface (table, floor, wall)
3. **Tap to Place**: Tap on the surface to place the AR model
4. **Interact**: Use sliders to adjust size, distance, rotation, and height
5. **Capture**: Take photos of your AR experience
6. **Share**: Share your AR photos with others

## Mobile Optimization

- Touch-optimized sliders with larger touch targets
- Responsive design for all screen sizes
- Gesture controls (pinch-to-zoom, drag-to-rotate)
- Orientation change support
- Battery-conscious performance optimization

## AR Features

- **Plane Detection**: Automatically detects flat surfaces
- **Visual Feedback**: Green plane indicator shows detected surface
- **Stable Anchoring**: AR model stays locked to the plane
- **Real-time Controls**: Live adjustment of AR properties
- **Fallback Support**: Works even if GLB model fails to load

## Deployment

This application is configured for deployment on Render.com:

1. Connect your GitHub repository to Render
2. The `render.yaml` file contains the deployment configuration
3. Render will automatically build and deploy the application
4. HTTPS is automatically provided by Render

## File Structure

```
├── app.py                 # Flask application
├── requirements.txt       # Python dependencies
├── render.yaml           # Render deployment config
├── templates/
│   └── index.html        # Main AR page
├── static/
│   ├── css/
│   │   └── style.css     # Styles and mobile optimization
│   ├── js/
│   │   ├── script.js     # Main AR application logic
│   │   └── webxr-fallback.js  # AR.js components
│   └── models/
│       └── saraswati.glb # 3D model of Goddess Saraswati
└── README.md
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari (iOS 11.3+)
- Edge

**Note**: AR functionality requires HTTPS and camera access.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is created for SRM Institute of Science and Technology.

## Contact

For questions or support, please contact the development team.

---

**Happy Saraswati Puja! 🙏✨**

*May Goddess Saraswati bless you with knowledge and wisdom.*
