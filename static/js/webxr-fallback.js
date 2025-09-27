// WebXR Fallback for AR.js Plane Detection
AFRAME.registerComponent('ar-hit-test', {
    schema: {
        enabled: {type: 'boolean', default: true}
    },

    init: function () {
        this.el.sceneEl.addEventListener('loaded', () => {
            this.setupHitTest();
        });
        
        this.hitTestResults = [];
        this.isHitTesting = false;
        this.reticle = null;
    },

    setupHitTest: function() {
        // Create reticle if it doesn't exist
        this.reticle = document.querySelector('#reticle');
        
        // Fallback plane detection for browsers without WebXR
        if (!navigator.xr) {
            this.startFallbackDetection();
        } else {
            this.startWebXRDetection();
        }
    },

    startFallbackDetection: function() {
        // Simple fallback: assume ground plane at Y=0
        const camera = this.el.querySelector('a-camera') || this.el.sceneEl.querySelector('a-camera');
        
        if (camera) {
            // Simulate plane detection after a delay
            setTimeout(() => {
                this.simulatePlaneDetection();
            }, 2000);
        }
    },

    simulatePlaneDetection: function() {
        // Create a virtual plane at Y=0 (ground level)
        const planePosition = {x: 0, y: 0, z: -1.5};
        
        // Show reticle at the detected plane
        if (this.reticle) {
            this.reticle.setAttribute('position', `${planePosition.x} ${planePosition.y} ${planePosition.z}`);
            this.reticle.setAttribute('visible', true);
        }

        // Show AR plane
        const arPlane = document.querySelector('#arPlane');
        if (arPlane) {
            arPlane.setAttribute('position', `${planePosition.x} ${planePosition.y} ${planePosition.z}`);
            arPlane.setAttribute('visible', true);
        }

        // Store hit test result
        this.hitTestResults.push({
            position: planePosition,
            rotation: {x: -90, y: 0, z: 0} // Flat on ground
        });

        // Enable placement
        this.isHitTesting = true;
        
        // Dispatch custom event
        this.el.emit('ar-hit-test-start');
    },

    startWebXRDetection: function() {
        // For future WebXR implementation
        console.log('WebXR AR hit testing not yet implemented');
        this.startFallbackDetection(); // Use fallback for now
    },

    getHitTestResults: function() {
        return this.hitTestResults;
    }
});

// Component for gesture detection (pinch, rotate, etc.)
AFRAME.registerComponent('gesture-detector', {
    schema: {
        enabled: {type: 'boolean', default: true}
    },

    init: function () {
        this.onTouchStart = this.onTouchStart.bind(this);
        this.onTouchEnd = this.onTouchEnd.bind(this);
        this.onTouchMove = this.onTouchMove.bind(this);
        
        this.touches = [];
        this.initialDistance = 0;
        this.initialScale = 1;
        
        if (this.data.enabled) {
            this.addEventListeners();
        }
    },

    addEventListeners: function() {
        const el = this.el;
        
        el.addEventListener('touchstart', this.onTouchStart);
        el.addEventListener('touchend', this.onTouchEnd);
        el.addEventListener('touchmove', this.onTouchMove);
    },

    onTouchStart: function(event) {
        this.touches = Array.from(event.touches);
        
        if (this.touches.length === 2) {
            // Start pinch gesture
            this.initialDistance = this.getDistance(this.touches[0], this.touches[1]);
            const target = document.querySelector('#arContent');
            if (target) {
                const scale = target.getAttribute('scale') || {x: 1, y: 1, z: 1};
                this.initialScale = scale.x;
            }
        }
    },

    onTouchMove: function(event) {
        event.preventDefault();
        
        // Only allow gestures if AR is locked
        if (!window.saraswatiAR || !window.saraswatiAR.arLocked) {
            return;
        }
        
        if (event.touches.length === 2 && this.initialDistance > 0) {
            // Handle pinch to scale
            const currentDistance = this.getDistance(event.touches[0], event.touches[1]);
            const scaleFactor = currentDistance / this.initialDistance;
            const newScale = Math.max(0.3, Math.min(3.0, this.initialScale * scaleFactor));
            
            const target = document.querySelector('#arContent');
            if (target) {
                target.setAttribute('scale', `${newScale} ${newScale} ${newScale}`);
                
                // Update AR controls if they exist
                if (window.saraswatiAR) {
                    window.saraswatiAR.arControls.scale = newScale;
                    window.saraswatiAR.updateControlValues();
                }
            }
        } else if (event.touches.length === 1) {
            // Handle single finger rotation (only Y-axis when locked)
            const target = document.querySelector('#arContent');
            if (target && this.lastTouch) {
                const deltaX = event.touches[0].clientX - this.lastTouch.clientX;
                const rotationDelta = deltaX * 0.5; // Sensitivity factor
                
                const currentRotation = target.getAttribute('rotation') || {x: 0, y: 0, z: 0};
                const newRotation = {
                    x: 0, // Keep X rotation locked
                    y: (currentRotation.y + rotationDelta) % 360,
                    z: 0  // Keep Z rotation locked
                };
                
                target.setAttribute('rotation', `${newRotation.x} ${newRotation.y} ${newRotation.z}`);
                
                // Update AR controls if they exist
                if (window.saraswatiAR) {
                    window.saraswatiAR.arControls.rotation = newRotation.y;
                    window.saraswatiAR.updateControlValues();
                }
            }
            this.lastTouch = event.touches[0];
        }
    },

    onTouchEnd: function(event) {
        this.touches = Array.from(event.touches);
        
        if (this.touches.length < 2) {
            this.initialDistance = 0;
        }
    },

    getDistance: function(touch1, touch2) {
        const dx = touch1.clientX - touch2.clientX;
        const dy = touch1.clientY - touch2.clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }
});

// Enhanced AR cursor component for better interaction
AFRAME.registerComponent('ar-cursor', {
    dependencies: ['raycaster'],
    
    init: function() {
        const el = this.el;
        const sceneEl = el.sceneEl;
        
        // Setup raycaster for object intersection
        el.setAttribute('raycaster', {
            objects: '.clickable',
            far: 20,
            interval: 100
        });
        
        // Handle intersection events
        el.addEventListener('raycaster-intersection', (e) => {
            const intersectedEl = e.detail.els[0];
            if (intersectedEl) {
                intersectedEl.emit('hover-start');
            }
        });
        
        el.addEventListener('raycaster-intersection-cleared', (e) => {
            const clearedEl = e.detail.el;
            if (clearedEl) {
                clearedEl.emit('hover-end');
            }
        });
    }
});

// Performance monitor component
AFRAME.registerComponent('performance-monitor', {
    schema: {
        enabled: {type: 'boolean', default: true},
        interval: {type: 'number', default: 1000}
    },

    init: function() {
        this.lastTime = performance.now();
        this.frameCount = 0;
        this.fps = 60;
        
        if (this.data.enabled) {
            this.startMonitoring();
        }
    },

    startMonitoring: function() {
        setInterval(() => {
            const currentTime = performance.now();
            const delta = currentTime - this.lastTime;
            this.fps = Math.round(1000 / (delta / this.frameCount));
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            // Log performance warnings
            if (this.fps < 20) {
                console.warn(`Low FPS detected: ${this.fps}`);
            }
            
            // Optimize based on performance
            this.optimizePerformance();
            
        }, this.data.interval);
    },

    tick: function() {
        this.frameCount++;
    },

    optimizePerformance: function() {
        if (this.fps < 25) {
            // Reduce particle count or animation complexity
            const particles = document.querySelectorAll('a-sphere[animation]');
            particles.forEach(particle => {
                if (particles.length > 2) {
                    particle.setAttribute('visible', false);
                }
            });
        }
    }
});

// Auto-rotate component for models
AFRAME.registerComponent('auto-rotate', {
    schema: {
        axis: {type: 'string', default: 'y'},
        speed: {type: 'number', default: 1}
    },

    tick: function(time, timeDelta) {
        const rotation = this.el.getAttribute('rotation');
        const axis = this.data.axis;
        const speed = this.data.speed;
        
        if (axis === 'y') {
            rotation.y += speed * (timeDelta / 1000) * 30; // 30 degrees per second
        } else if (axis === 'x') {
            rotation.x += speed * (timeDelta / 1000) * 30;
        } else if (axis === 'z') {
            rotation.z += speed * (timeDelta / 1000) * 30;
        }
        
        this.el.setAttribute('rotation', rotation);
    }
});

// Model fallback handler
AFRAME.registerComponent('model-fallback', {
    schema: {
        fallbackGeometry: {type: 'string', default: 'box'},
        fallbackColor: {type: 'string', default: '#FFD700'}
    },

    init: function() {
        const el = this.el;
        
        // Listen for model loading events
        el.addEventListener('model-loaded', () => {
            console.log('Model loaded successfully');
            this.hideLoadingIndicator();
        });
        
        el.addEventListener('model-error', () => {
            console.warn('Model failed to load, showing fallback');
            this.showFallback();
        });
        
        // Set a timeout for loading
        setTimeout(() => {
            if (!el.getObject3D('mesh')) {
                console.log('Model loading timeout, showing fallback');
                this.showFallback();
            }
        }, 10000); // 10 second timeout
    },

    showFallback: function() {
        const el = this.el;
        
        // Create fallback geometry
        const fallbackEntity = document.createElement('a-entity');
        fallbackEntity.setAttribute('geometry', {
            primitive: this.data.fallbackGeometry,
            height: 2,
            width: 1,
            depth: 1
        });
        fallbackEntity.setAttribute('material', {
            color: this.data.fallbackColor,
            metalness: 0.3,
            roughness: 0.4
        });
        fallbackEntity.setAttribute('auto-rotate', {axis: 'y', speed: 0.5});
        
        // Add fallback to parent
        el.parentNode.appendChild(fallbackEntity);
        
        // Hide the original model element
        el.setAttribute('visible', false);
        
        this.hideLoadingIndicator();
    },

    hideLoadingIndicator: function() {
        const loadingIndicator = document.querySelector('.model-loading');
        if (loadingIndicator) {
            loadingIndicator.remove();
        }
    }
});

// AR Plane Anchor Component
AFRAME.registerComponent('ar-plane-anchor', {
    schema: {
        enabled: {type: 'boolean', default: true}
    },

    init: function() {
        this.el.sceneEl.addEventListener('loaded', () => {
            this.setupPlaneAnchor();
        });
    },

    setupPlaneAnchor: function() {
        // Monitor plane position and keep model anchored
        setInterval(() => {
            if (this.data.enabled) {
                const plane = document.querySelector('#arPlane');
                if (plane && plane.getAttribute('visible') === 'true') {
                    const planePosition = plane.getAttribute('position');
                    const planeRotation = plane.getAttribute('rotation');
                    
                    // Update model position to match plane
                    this.el.setAttribute('position', planePosition);
                    this.el.setAttribute('rotation', planeRotation);
                }
            }
        }, 100);
    }
});

// Initialize components
document.addEventListener('DOMContentLoaded', () => {
    console.log('AR.js Fallback Components Loaded');
    
    // Add performance monitor to scene
    const scene = document.querySelector('a-scene');
    if (scene) {
        scene.setAttribute('performance-monitor', '');
    }
});