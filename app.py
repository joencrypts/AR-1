from flask import Flask, render_template, send_from_directory, request
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Security headers for production
@app.after_request
def after_request(response):
    # Add security headers
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    
    # CORS headers for AR.js
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    
    return response

@app.route('/')
def index():
    """Main AR page"""
    return render_template('index.html')

@app.route('/static/models/<path:filename>')
def models(filename):
    """Serve 3D model files with proper headers"""
    response = send_from_directory('static/models', filename)
    response.headers['Cache-Control'] = 'public, max-age=31536000'  # 1 year cache
    return response

@app.route('/favicon.ico')
def favicon():
    """Serve favicon"""
    return send_from_directory(os.path.join(app.root_path, 'static'),
                               'favicon.ico', mimetype='image/vnd.microsoft.icon')

@app.route('/health')
def health():
    """Health check endpoint for Render"""
    return {'status': 'healthy', 'service': 'saraswati-ar-app'}

if __name__ == '__main__':
    # Get port from environment variable (Render sets this)
    port = int(os.environ.get('PORT', 5005))
    
    # Run the app
    app.run(host='0.0.0.0', port=port, debug=False)