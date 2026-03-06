from flask import Flask, jsonify, request
from flask_cors import CORS
import os
import json

# Initialize Flask app
app = Flask(__name__)

# Enable CORS for all routes
CORS(app)


# Example POST endpoint
@app.route('/api/example', methods=['POST'])
def post_example():
    """Example POST endpoint"""
    try:
        data = request.get_json()

        if not data:
            return jsonify({
                'error': 'No JSON data provided'
            }), 400

        # Process the data here
        return jsonify({
            'message': 'Data received successfully',
            'received_data': data
        }), 201

    except Exception as e:
        return jsonify({
            'error': str(e)
        }), 500


@app.route('/api/available_locations', methods=['GET'])
def get_available_locations():
    """Get available locations"""
    # Load locations from JSON file
    json_path = os.path.join(os.path.dirname(__file__), 'data', 'locations.json')
    with open(json_path, 'r', encoding='utf-8') as f:
        locations_data = json.load(f)

    return jsonify({
        'locations': [
            {
                'value': location['value'],
                'text': location['text'],
                'abbreviation': location['abbreviation']
            }
            for location in locations_data['location']
        ]
    }), 200


@app.route('/api/available_models', methods=['GET'])
def get_available_models():
    """Get available models"""
    # Load models from JSON file
    json_path = os.path.join(os.path.dirname(__file__), 'data', 'models.json')
    with open(json_path, 'r', encoding='utf-8') as f:
        models_data = json.load(f)

    return jsonify({
        'models': models_data['models']
    }), 200


@app.route('/api/latest_target_data', methods=['POST'])
def get_latest_target_data():
    """Get latest target data for a specific state"""
    data = request.get_json()

    if not data or 'state' not in data:
        return jsonify({
            'error': 'Missing "state" in request body'
        }), 400

    state = data['state']

    # Load latest hospitalization target data from JSON file
    json_path = os.path.join(
        os.path.dirname(__file__),
        'data',
        'CDC',
        'processed_influ_hospitalization',
        'latest_flu_target_hospitalization_admissions_data.json'
    )
    with open(json_path, 'r', encoding='utf-8') as f:
        all_target_data = json.load(f)

    if state not in all_target_data:
        return jsonify({
            'error': f'State "{state}" not found in target data'
        }), 404

    return jsonify({
        'state': state,
        'target_data': all_target_data[state]
    }), 200


@app.route('/api/historical_target_data', methods=['POST'])
def get_historical_target_data():
    """Get historical target data for a specific state and date"""
    data = request.get_json()

    if not data or 'state' not in data or 'date' not in data:
        return jsonify({
            'error': 'Missing "state" or "date" in request body'
        }), 400

    state = data['state']
    date = data['date']  # Expected format: YYYY-MM-DD

    # Build path to the specific historical JSON file based on the date
    filename = f'{date}_flu_target_hospital_admissions_data.json'
    json_path = os.path.join(
        os.path.dirname(__file__),
        'data',
        'CDC',
        'processed_influ_hospitalization',
        filename
    )

    if not os.path.exists(json_path):
        return jsonify({
            'error': f'No target data file found for date "{date}"'
        }), 404

    with open(json_path, 'r', encoding='utf-8') as f:
        all_target_data = json.load(f)

    if state not in all_target_data:
        return jsonify({
            'error': f'State "{state}" not found in target data for date "{date}"'
        }), 404

    return jsonify({
        'state': state,
        'date': date,
        'target_data': all_target_data[state]
    }), 200


@app.route('/api/latest_model_data', methods=['POST'])
def get_latest_model_data():
    """Get latest model data for a specific state and model"""
    data = request.get_json()

    if not data or 'state' not in data or 'model' not in data:
        return jsonify({
            'error': 'Missing "state" or "model" in request body'
        }), 400

    state = data['state']
    model = data['model']  # Expected values: "NAU-epymorph", "NAU-vuIPES"

    # Map model name to folder under data/NAU
    model_folder_map = {
        'NAU-epymorph': 'epymorph',
        'NAU-vuIPES': 'vuIPES',
    }

    if model not in model_folder_map:
        return jsonify({
            'error': f'Unsupported model "{model}"'
        }), 400

    model_folder = model_folder_map[model]

    # Latest JSON file naming convention differs slightly by model
    # (note the spelling/casing difference for NAU-vuIPES → NAU-vulPES)
    model_filename_map = {
        'NAU-epymorph': 'latest-NAU-epymorph.json',
        'NAU-vuIPES': 'latest-NAU-vulPES.json',
    }

    filename = model_filename_map[model]

    json_path = os.path.join(
        os.path.dirname(__file__),
        'data',
        'NAU',
        model_folder,
        'processed',
        filename
    )

    if not os.path.exists(json_path):
        return jsonify({
            'error': f'Latest data file not found for model "{model}"'
        }), 404

    with open(json_path, 'r', encoding='utf-8') as f:
        all_model_data = json.load(f)

    if state not in all_model_data:
        return jsonify({
            'error': f'State "{state}" not found in model data for model "{model}"'
        }), 404

    return jsonify({
        'state': state,
        'model': model,
        'model_data': all_model_data[state]
    }), 200


@app.route('/api/historical_model_data', methods=['POST'])
def get_historical_model_data():
    """Get historical model data for a specific state, model, and date"""
    data = request.get_json()

    if not data or 'state' not in data or 'model' not in data or 'date' not in data:
        return jsonify({
            'error': 'Missing "state", "model", or "date" in request body'
        }), 400

    state = data['state']
    model = data['model']  # Expected values: "NAU-epymorph", "NAU-vuIPES"
    date = data['date']    # Expected format: YYYY-MM-DD

    # Map model name to folder under data/NAU
    model_folder_map = {
        'NAU-epymorph': 'epymorph',
        'NAU-vuIPES': 'vuIPES',
    }

    if model not in model_folder_map:
        return jsonify({
            'error': f'Unsupported model "{model}"'
        }), 400

    model_folder = model_folder_map[model]

    # Historical JSON file naming convention
    # e.g. 2025-11-22-NAU-epymorph.json, 2025-11-22-NAU-vulPES.json
    model_filename_suffix_map = {
        'NAU-epymorph': 'NAU-epymorph',
        'NAU-vuIPES': 'NAU-vulPES',
    }

    filename = f'{date}-{model_filename_suffix_map[model]}.json'

    json_path = os.path.join(
        os.path.dirname(__file__),
        'data',
        'NAU',
        model_folder,
        'processed',
        filename
    )

    if not os.path.exists(json_path):
        return jsonify({
            'error': f'No model data file found for model "{model}" on date "{date}"'
        }), 404

    with open(json_path, 'r', encoding='utf-8') as f:
        all_model_data = json.load(f)

    if state not in all_model_data:
        return jsonify({
            'error': f'State "{state}" not found in model data for model "{model}" on date "{date}"'
        }), 404

    return jsonify({
        'state': state,
        'model': model,
        'date': date,
        'model_data': all_model_data[state]
    }), 200


# Error handlers
@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        'error': 'Not found',
        'message': 'The requested resource was not found'
    }), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({
        'error': 'Internal server error',
        'message': 'An unexpected error occurred'
    }), 500


@app.errorhandler(400)
def bad_request(error):
    """Handle 400 errors"""
    return jsonify({
        'error': 'Bad request',
        'message': 'The request was invalid'
    }), 400


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
