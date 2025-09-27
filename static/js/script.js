// AR Application JavaScript
class SaraswatiAR {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.markerVisible = false;
        this.capturedImages = [];
        this.userName = 'User';
        this.arContentVisible = false;
        this.arLocked = false;
        this.lockedPosition = null;
        this.lockedRotation = null;
        
        // AR Control properties
        this.arControls = {
            scale: 1.0,
            distance: 2.0,
            rotation: 0,
            height: 0.0
        };
        
        this.init();
    }

    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupAR());
        } else {
            this.setupAR();
        }
    }

    setupAR() {
        this.scene = document.querySelector('#arScene');
        this.camera = document.querySelector('a-camera');
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Setup name modal
        this.setupNameModal();
        
        // Setup AR controls
        this.setupARControls();
        
        // Hide loading overlay after scene is loaded
        this.scene.addEventListener('loaded', () => {
            setTimeout(() => {
                document.getElementById('loadingOverlay').style.display = 'none';
                // Show name modal after loading
                document.getElementById('nameModal').style.display = 'flex';
            }, 2000);
        });

        // Check for Web Share API support
        if (navigator.share) {
            document.getElementById('shareBtn').style.display = 'flex';
        }
    }

    setupNameModal() {
        const nameInput = document.getElementById('userNameInput');
        const startBtn = document.getElementById('startARBtn');
        
        // Handle Enter key in name input
        nameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.startARExperience();
            }
        });
        
        // Handle start button click
        startBtn.addEventListener('click', () => {
            this.startARExperience();
        });
    }

    startARExperience() {
        const nameInput = document.getElementById('userNameInput');
        const userName = nameInput.value.trim();
        
        if (userName) {
            this.userName = userName;
            // Update the user name text in AR
            const userNameText = document.getElementById('userNameText');
            if (userNameText) {
                userNameText.setAttribute('value', `Welcome, ${userName}!`);
            }
        }
        
        // Hide name modal
        document.getElementById('nameModal').style.display = 'none';
        
        // Show surface tap instructions
        this.showSurfaceInstructions();
        
        // Start AR detection
        this.startARDetection();
    }

    setupARControls() {
        // Control panel toggle
        const toggleControlsBtn = document.getElementById('toggleControlsBtn');
        const controlPanel = document.getElementById('arControlPanel');
        const toggleControls = document.getElementById('toggleControls');
        
        toggleControlsBtn.addEventListener('click', () => {
            controlPanel.classList.toggle('visible');
            const isVisible = controlPanel.classList.contains('visible');
            toggleControlsBtn.querySelector('span').textContent = isVisible ? 'Hide' : 'Controls';
        });
        
        toggleControls.addEventListener('click', () => {
            controlPanel.classList.remove('visible');
            toggleControlsBtn.querySelector('span').textContent = 'Controls';
        });
        
        // Size slider
        const sizeSlider = document.getElementById('sizeSlider');
        sizeSlider.addEventListener('input', (e) => {
            this.arControls.scale = parseFloat(e.target.value);
            this.updateARContent();
            this.updateControlValues();
        });
        
        // Distance slider
        const distanceSlider = document.getElementById('distanceSlider');
        distanceSlider.addEventListener('input', (e) => {
            this.arControls.distance = parseFloat(e.target.value);
            this.updateARContent();
            this.updateControlValues();
        });
        
        // Rotation slider
        const rotationSlider = document.getElementById('rotationSlider');
        rotationSlider.addEventListener('input', (e) => {
            this.arControls.rotation = parseFloat(e.target.value);
            this.updateARContent();
            this.updateControlValues();
        });
        
        // Height slider
        const heightSlider = document.getElementById('heightSlider');
        heightSlider.addEventListener('input', (e) => {
            this.arControls.height = parseFloat(e.target.value);
            this.updateARContent();
            this.updateControlValues();
        });
        
        // Reset button
        const resetBtn = document.getElementById('resetBtn');
        resetBtn.addEventListener('click', () => this.resetARControls());
        
        // Initialize control values
        this.updateControlValues();
    }

    adjustSize(delta) {
        this.arControls.scale = Math.max(0.3, Math.min(3.0, this.arControls.scale + delta));
        this.updateARContent();
        this.updateControlValues();
    }

    adjustDistance(delta) {
        this.arControls.distance = Math.max(0.5, Math.min(5.0, this.arControls.distance + delta));
        this.updateARContent();
        this.updateControlValues();
    }

    adjustRotation(delta) {
        this.arControls.rotation = (this.arControls.rotation + delta) % 360;
        this.updateARContent();
        this.updateControlValues();
    }

    adjustHeight(delta) {
        this.arControls.height = Math.max(-1.0, Math.min(2.0, this.arControls.height + delta));
        this.updateARContent();
        this.updateControlValues();
    }

    updateARContent() {
        const arContent = document.querySelector('#arContent');
        if (arContent && this.arLocked) {
            // Update position relative to locked position
            const basePosition = this.lockedPosition || { x: 0, y: 0, z: -2 };
            arContent.setAttribute('position', `${basePosition.x} ${basePosition.y + this.arControls.height} ${basePosition.z - this.arControls.distance}`);
            
            // Update scale
            arContent.setAttribute('scale', `${this.arControls.scale} ${this.arControls.scale} ${this.arControls.scale}`);
            
            // Update rotation (only Y-axis rotation allowed when locked)
            arContent.setAttribute('rotation', `0 ${this.arControls.rotation} 0`);
        }
    }

    updateControlValues() {
        document.getElementById('sizeValue').textContent = `${this.arControls.scale.toFixed(1)}x`;
        document.getElementById('distanceValue').textContent = `${this.arControls.distance.toFixed(1)}m`;
        document.getElementById('rotationValue').textContent = `${this.arControls.rotation}°`;
        document.getElementById('heightValue').textContent = `${this.arControls.height.toFixed(1)}m`;
    }

    resetARControls() {
        this.arControls = {
            scale: 1.0,
            distance: 2.0,
            rotation: 0,
            height: 0.0
        };
        this.updateARContent();
        this.updateControlValues();
        this.showStatus('AR controls reset to default', 'info');
    }

    showSurfaceInstructions() {
        const surfaceInstructions = document.getElementById('surfaceInstructions');
        surfaceInstructions.style.display = 'block';
        
        // Auto-hide after 10 seconds if no interaction
        setTimeout(() => {
            if (surfaceInstructions.style.display !== 'none') {
                this.hideSurfaceInstructions();
            }
        }, 10000);
    }

    hideSurfaceInstructions() {
        const surfaceInstructions = document.getElementById('surfaceInstructions');
        surfaceInstructions.style.display = 'none';
    }

    startARDetection() {
        // Show reticle for surface detection
        const reticle = document.querySelector('#reticle');
        if (reticle) {
            reticle.setAttribute('visible', true);
        }
        
        // Enable AR plane detection
        this.enableARPlaneDetection();
        
        // Enable surface tap detection
        this.enableSurfaceTapDetection();
    }

    enableARPlaneDetection() {
        // Listen for AR plane detection events
        this.scene.addEventListener('ar-hit-test-start', () => {
            this.showStatus('Surface detected! Tap to place AR model', 'info');
        });
        
        // Monitor for plane detection
        this.monitorPlaneDetection();
    }

    monitorPlaneDetection() {
        // Check for plane detection every 100ms
        setInterval(() => {
            if (!this.arLocked) {
                const plane = document.querySelector('#arPlane');
                if (plane && plane.getAttribute('visible') === 'true') {
                    this.showStatus('Surface detected! Tap to place AR model', 'info');
                }
            }
        }, 100);
    }

    enableSurfaceTapDetection() {
        // Add click listener to the scene for surface detection
        this.scene.addEventListener('click', (event) => {
            if (!this.arLocked) {
                this.lockARToSurface(event);
            }
        });
        
        // Add touch listener for mobile
        this.scene.addEventListener('touchstart', (event) => {
            if (!this.arLocked) {
                event.preventDefault();
                this.lockARToSurface(event);
            }
        });
    }

    lockARToSurface(event) {
        // Hide surface instructions
        this.hideSurfaceInstructions();
        
        // Get the detected plane position
        const plane = document.querySelector('#arPlane');
        let tapPosition;
        
        if (plane && plane.getAttribute('visible') === 'true') {
            // Use actual plane position
            const planePosition = plane.getAttribute('position');
            tapPosition = {
                x: planePosition.x,
                y: planePosition.y,
                z: planePosition.z
            };
        } else {
            // Fallback to calculated position
            tapPosition = this.calculateTapPosition(event);
        }
        
        // Lock AR content to the tapped position
        this.lockARContent(tapPosition);
        
        // Show success message
        this.showStatus('AR model locked to surface! 🎯', 'success');
        
        // Show control panel
        document.querySelector('.ui-controls').classList.add('visible');
        
        // Show regular instructions
        setTimeout(() => {
            this.showInstructions();
        }, 2000);
    }

    calculateTapPosition(event) {
        // Get camera position and rotation
        const camera = this.camera;
        const cameraPosition = camera.getAttribute('position');
        const cameraRotation = camera.getAttribute('rotation');
        
        // Calculate position in front of camera (simplified)
        const distance = 2.0; // Default distance
        const x = 0; // Center horizontally
        const y = 0; // Ground level
        const z = -distance; // In front of camera
        
        return { x, y, z };
    }

    lockARContent(position) {
        const arContent = document.querySelector('#arContent');
        
        if (arContent) {
            // Set locked position
            this.lockedPosition = position;
            this.lockedRotation = { x: 0, y: 0, z: 0 };
            
            // Position AR content on the plane
            arContent.setAttribute('position', `${position.x} ${position.y} ${position.z}`);
            arContent.setAttribute('rotation', '0 0 0');
            arContent.setAttribute('visible', true);
            
            // Ensure GLB model is properly positioned
            this.positionGLBModel(position);
            
            // Mark as locked
            this.arLocked = true;
            this.arContentVisible = true;
            this.markerVisible = true;
            
            // Disable animations and interactions
            this.disableARAnimations();
            
            // Update control values
            this.updateControlValues();
        }
    }

    positionGLBModel(planePosition) {
        // Get the GLB model and fallback model
        const glbModel = document.querySelector('#saraswatiModel');
        const fallbackModel = document.querySelector('#fallbackModel');
        
        // Position GLB model on the plane
        if (glbModel) {
            glbModel.setAttribute('position', '0 0 0');
            glbModel.setAttribute('rotation', '0 0 0');
            glbModel.setAttribute('scale', '0.8 0.8 0.8');
        }
        
        // Position fallback model on the plane
        if (fallbackModel) {
            fallbackModel.setAttribute('position', '0 0 0');
            fallbackModel.setAttribute('rotation', '0 0 0');
        }
        
        // Ensure the model stays on the plane
        this.anchorToPlane();
    }

    anchorToPlane() {
        // Create a plane anchor for the GLB model
        const arContent = document.querySelector('#arContent');
        if (arContent) {
            // Add plane anchor component
            arContent.setAttribute('ar-plane-anchor', '');
            
            // Ensure model stays on plane
            const model = document.querySelector('#saraswatiModel') || document.querySelector('#fallbackModel');
            if (model) {
                model.setAttribute('ar-plane-anchor', '');
            }
        }
    }

    disableARAnimations() {
        // Remove all animations from AR content
        const arContent = document.querySelector('#arContent');
        if (arContent) {
            // Remove rotation animations
            const animatedElements = arContent.querySelectorAll('[animation]');
            animatedElements.forEach(element => {
                element.removeAttribute('animation');
            });
            
            // Disable gesture controls
            arContent.setAttribute('gesture-detector', 'enabled: false');
        }
    }

    simulatePlaneDetection() {
        // This method is now replaced by lockARToSurface
        // Keep for compatibility but redirect to surface tap
        this.showSurfaceInstructions();
    }

    setupEventListeners() {
        // Capture button
        document.getElementById('captureBtn').addEventListener('click', () => {
            this.captureScreenshot();
        });

        // Share button
        document.getElementById('shareBtn').addEventListener('click', () => {
            this.shareImage();
        });

        // Model interaction
        const model = document.querySelector('#saraswatiEntity');
        if (model) {
            model.addEventListener('click', () => {
                this.showStatus(`🙏 Goddess Saraswati blesses ${this.userName} with knowledge!`, 'blessing');
            });
        }

        // AR content click to place
        const arContent = document.querySelector('#arContent');
        if (arContent) {
            arContent.addEventListener('click', () => {
                if (!this.arContentVisible) {
                    this.simulatePlaneDetection();
                }
            });
        }

        // Handle device orientation for mobile
        if (screen.orientation && screen.orientation.addEventListener) {
            screen.orientation.addEventListener('change', () => {
                setTimeout(() => this.handleOrientationChange(), 500);
            });
        }
        
        // Handle window resize for orientation changes
        window.addEventListener('resize', () => {
            setTimeout(() => this.handleOrientationChange(), 300);
        });
        
        // Handle orientation change events
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.handleOrientationChange(), 500);
        });

        // Handle screen tap for AR placement
        this.scene.addEventListener('click', (event) => {
            if (!this.arContentVisible) {
                this.simulatePlaneDetection();
            }
        });
    }

    captureScreenshot() {
        if (!this.arContentVisible) {
            this.showStatus('Please place the AR model first', 'warning');
            return;
        }

        try {
            // Get the canvas element
            const canvas = document.querySelector('canvas');
            if (!canvas) {
                throw new Error('Canvas not found');
            }

            // Create capture effect
            this.createCaptureEffect();

            // Convert canvas to blob
            canvas.toBlob((blob) => {
                if (blob) {
                    const url = URL.createObjectURL(blob);
                    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
                    const filename = `saraswati-ar-${timestamp}.png`;

                    // Store for sharing
                    this.capturedImages.push({
                        blob: blob,
                        url: url,
                        filename: filename
                    });

                    // Download image
                    this.downloadImage(url, filename);
                    
                    this.showStatus('📸 Photo captured successfully!', 'success');

                    // Show share button if supported
                    if (navigator.share) {
                        document.getElementById('shareBtn').style.display = 'flex';
                    }
                } else {
                    throw new Error('Failed to create image blob');
                }
            }, 'image/png', 0.95);

        } catch (error) {
            console.error('Capture failed:', error);
            this.showStatus('Failed to capture image', 'error');
        }
    }

    downloadImage(url, filename) {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    async shareImage() {
        if (this.capturedImages.length === 0) {
            this.showStatus('No captured images to share', 'warning');
            return;
        }

        const latestImage = this.capturedImages[this.capturedImages.length - 1];

        if (navigator.share) {
            try {
                const file = new File([latestImage.blob], latestImage.filename, {
                    type: 'image/png'
                });

                await navigator.share({
                    title: 'Saraswati AR Experience',
                    text: 'Happy Saraswati Pooja from SRM Institute! 🙏✨ #SaraswatiPooja #AR #SRMInstitute',
                    files: [file]
                });

                this.showStatus('Image shared successfully! 📤', 'success');
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Share failed:', error);
                    this.fallbackShare(latestImage.url);
                }
            }
        } else {
            this.fallbackShare(latestImage.url);
        }
    }

    fallbackShare(imageUrl) {
        // Copy link to clipboard
        if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href).then(() => {
                this.showStatus('App link copied to clipboard! 📋', 'success');
            });
        } else {
            this.showStatus('Share not supported on this device', 'warning');
        }
    }

    createCaptureEffect() {
        // Create flash effect
        const flash = document.createElement('div');
        flash.className = 'capture-flash';
        flash.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: white;
            opacity: 0.8;
            z-index: 9999;
            pointer-events: none;
            animation: captureFlash 0.3s ease-out;
        `;

        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 300);

        // Add CSS for flash animation if not exists
        if (!document.querySelector('#captureFlashStyle')) {
            const style = document.createElement('style');
            style.id = 'captureFlashStyle';
            style.textContent = `
                @keyframes captureFlash {
                    0% { opacity: 0; }
                    50% { opacity: 0.8; }
                    100% { opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    showStatus(message, type = 'info') {
        const statusEl = document.getElementById('statusMessage');
        statusEl.textContent = message;
        statusEl.className = `status-message show ${type}`;

        // Auto hide after 3 seconds
        setTimeout(() => {
            statusEl.classList.remove('show');
        }, 3000);
    }

    showInstructions() {
        document.getElementById('instructions').classList.add('show');
    }

    closeInstructions() {
        document.getElementById('instructions').classList.remove('show');
    }

    handleOrientationChange() {
        // Refresh AR after orientation change
        if (this.scene && this.scene.systems.webxr) {
            this.scene.systems.webxr.sessionEnd();
        }
        
        // Adjust control panel position based on orientation
        const controlPanel = document.getElementById('arControlPanel');
        const isLandscape = window.innerWidth > window.innerHeight;
        
        if (controlPanel) {
            if (isLandscape) {
                controlPanel.style.right = '20px';
                controlPanel.style.top = '50%';
                controlPanel.style.transform = 'translateY(-50%)';
            } else {
                controlPanel.style.right = '15px';
                controlPanel.style.top = '60%';
                controlPanel.style.transform = 'translateY(-50%)';
            }
        }
        
        // Adjust UI controls for orientation
        const uiControls = document.querySelector('.ui-controls');
        if (uiControls) {
            if (isLandscape) {
                uiControls.style.flexDirection = 'row';
                uiControls.style.bottom = '20px';
            } else {
                uiControls.style.flexDirection = 'row';
                uiControls.style.bottom = '25px';
            }
        }
        
        // Show orientation change message
        this.showStatus('Orientation changed - AR adjusted', 'info');
    }
}

// Global functions for HTML onclick handlers
function showInstructions() {
    if (window.saraswatiAR) {
        window.saraswatiAR.showInstructions();
    }
}

function closeInstructions() {
    if (window.saraswatiAR) {
        window.saraswatiAR.closeInstructions();
    }
}

// Initialize the AR application
window.saraswatiAR = new SaraswatiAR();

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Page is hidden, pause any intensive operations
        console.log('AR app paused');
    } else {
        // Page is visible again, resume operations
        console.log('AR app resumed');
    }
});

// Handle errors
window.addEventListener('error', (event) => {
    console.error('AR App Error:', event.error);
    if (window.saraswatiAR) {
        window.saraswatiAR.showStatus('An error occurred. Please refresh the page.', 'error');
    }
});

// Performance monitoring
if ('performance' in window) {
    window.addEventListener('load', () => {
        setTimeout(() => {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('AR App Load Time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
        }, 0);
    });
}