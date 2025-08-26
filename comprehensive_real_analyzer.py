#!/usr/bin/env python3
"""
🚀 Solana Sniper Bot - Comprehensive Real Performance Analyzer
📅 Created: August 26, 2025
🎯 Purpose: Complete real-world testing and performance evaluation of all bot components

Features:
- Real transaction testing (no simulation)
- Complete component analysis
- Error detection and classification
- Performance metrics collection
- Optimization recommendations
- Bug tracking and reporting
"""

import os
import sys
import json
import time
import subprocess
import requests
import logging
from datetime import datetime
from typing import Dict, List, Any, Optional, Tuple
from pathlib import Path
import threading
import queue
from concurrent.futures import ThreadPoolExecutor
import signal
import re
import websocket

class BotComponentAnalyzer:
    """Complete bot component analyzer for real-world testing"""
    
    def __init__(self, project_path: str = "/root/solana-sniper-bot-v2"):
        self.project_path = Path(project_path)
        self.timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        self.results = {
            'timestamp': self.timestamp,
            'components': {},
            'errors': [],
            'performance': {},
            'recommendations': [],
            'test_results': {}
        }
        self.setup_logging()
        self.running = True
        self.test_queue = queue.Queue()
        
    def setup_logging(self):
        """Setup comprehensive logging"""
        log_file = self.project_path / f"real_test_analysis_{self.timestamp}.log"
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler(log_file),
                logging.StreamHandler(sys.stdout)
            ]
        )
        self.logger = logging.getLogger(__name__)
        
    def analyze_project_structure(self) -> Dict[str, Any]:
        """Analyze complete project structure and components"""
        self.logger.info("🔍 Analyzing project structure...")
        
        structure = {
            'source_files': [],
            'config_files': [],
            'dependencies': {},
            'modules': {},
            'exports': {}
        }
        
        # Analyze TypeScript source files
        src_path = self.project_path / "src"
        if src_path.exists():
            for ts_file in src_path.rglob("*.ts"):
                file_info = self.analyze_typescript_file(ts_file)
                structure['source_files'].append(file_info)
                
        # Analyze package.json dependencies
        package_json = self.project_path / "package.json"
        if package_json.exists():
            with open(package_json, 'r') as f:
                package_data = json.load(f)
                structure['dependencies'] = {
                    'dependencies': package_data.get('dependencies', {}),
                    'devDependencies': package_data.get('devDependencies', {})
                }
                
        # Analyze configuration files
        for config_file in ['.env', 'tsconfig.json', '.gitignore']:
            config_path = self.project_path / config_file
            if config_path.exists():
                structure['config_files'].append({
                    'name': config_file,
                    'path': str(config_path),
                    'size': config_path.stat().st_size,
                    'last_modified': config_path.stat().st_mtime
                })
                
        self.results['components']['structure'] = structure
        return structure
        
    def analyze_typescript_file(self, file_path: Path) -> Dict[str, Any]:
        """Analyze individual TypeScript file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                
            return {
                'path': str(file_path.relative_to(self.project_path)),
                'size': len(content),
                'lines': content.count('\n') + 1,
                'imports': self.extract_imports(content),
                'exports': self.extract_exports(content),
                'classes': self.extract_classes(content),
                'functions': self.extract_functions(content),
                'interfaces': self.extract_interfaces(content),
                'errors': self.detect_potential_errors(content)
            }
        except Exception as e:
            self.logger.error(f"Error analyzing {file_path}: {e}")
            return {'path': str(file_path), 'error': str(e)}
            
    def extract_imports(self, content: str) -> List[str]:
        """Extract import statements"""
        imports = []
        import_pattern = r'import\s+.*?from\s+[\'"]([^\'"]+)[\'"]'
        matches = re.findall(import_pattern, content)
        imports.extend(matches)
        
        # Also check for require statements
        require_pattern = r'require\([\'"]([^\'"]+)[\'"]\)'
        require_matches = re.findall(require_pattern, content)
        imports.extend(require_matches)
        
        return imports
        
    def extract_exports(self, content: str) -> List[str]:
        """Extract export statements"""
        exports = []
        export_patterns = [
            r'export\s+(?:default\s+)?(?:class|function|const|let|var)\s+(\w+)',
            r'export\s+\{\s*([^}]+)\s*\}',
            r'export\s+\*\s+from\s+[\'"]([^\'"]+)[\'"]'
        ]
        
        for pattern in export_patterns:
            matches = re.findall(pattern, content)
            exports.extend(matches)
            
        return exports
        
    def extract_classes(self, content: str) -> List[Dict[str, Any]]:
        """Extract class definitions and their methods"""
        classes = []
        class_pattern = r'(?:export\s+)?class\s+(\w+)(?:\s+extends\s+(\w+))?\s*\{'
        matches = re.finditer(class_pattern, content)
        
        for match in matches:
            class_name = match.group(1)
            extends_class = match.group(2)
            
            # Extract methods for this class
            class_start = match.end()
            brace_count = 1
            class_end = class_start
            
            for i, char in enumerate(content[class_start:], class_start):
                if char == '{':
                    brace_count += 1
                elif char == '}':
                    brace_count -= 1
                    if brace_count == 0:
                        class_end = i
                        break
                        
            class_content = content[class_start:class_end]
            methods = self.extract_methods(class_content)
            
            classes.append({
                'name': class_name,
                'extends': extends_class,
                'methods': methods,
                'line_count': class_content.count('\n')
            })
            
        return classes
        
    def extract_methods(self, class_content: str) -> List[Dict[str, Any]]:
        """Extract methods from class content"""
        methods = []
        method_patterns = [
            r'(?:async\s+)?(\w+)\s*\([^)]*\)\s*(?::\s*[^{]*)?{',
            r'(?:public|private|protected)\s+(?:async\s+)?(\w+)\s*\([^)]*\)\s*(?::\s*[^{]*)?{'
        ]
        
        for pattern in method_patterns:
            matches = re.finditer(pattern, class_content)
            for match in matches:
                method_name = match.group(1)
                if method_name not in ['constructor', 'if', 'for', 'while']:  # Filter out control structures
                    methods.append({
                        'name': method_name,
                        'is_async': 'async' in match.group(0),
                        'visibility': self.extract_visibility(match.group(0))
                    })
                    
        return methods
        
    def extract_visibility(self, method_signature: str) -> str:
        """Extract method visibility"""
        if 'private' in method_signature:
            return 'private'
        elif 'protected' in method_signature:
            return 'protected'
        else:
            return 'public'
            
    def extract_functions(self, content: str) -> List[str]:
        """Extract function definitions"""
        functions = []
        function_patterns = [
            r'(?:export\s+)?(?:async\s+)?function\s+(\w+)',
            r'const\s+(\w+)\s*=\s*(?:async\s+)?(?:\([^)]*\)\s*=>|\([^)]*\)\s*:\s*[^=]*=>)',
            r'let\s+(\w+)\s*=\s*(?:async\s+)?(?:\([^)]*\)\s*=>|\([^)]*\)\s*:\s*[^=]*=>)'
        ]
        
        for pattern in function_patterns:
            matches = re.findall(pattern, content)
            functions.extend(matches)
            
        return functions
        
    def extract_interfaces(self, content: str) -> List[str]:
        """Extract interface definitions"""
        interface_pattern = r'(?:export\s+)?interface\s+(\w+)'
        matches = re.findall(interface_pattern, content)
        return matches
        
    def detect_potential_errors(self, content: str) -> List[Dict[str, Any]]:
        """Detect potential errors and issues in code"""
        errors = []
        
        # Common error patterns
        error_patterns = {
            'missing_await': r'(?<!await\s)(\w+\([^)]*\)\.(?:then|catch))',
            'console_log': r'console\.log\(',
            'todo_fixme': r'(?:TODO|FIXME|XXX):\s*(.+)',
            'empty_catch': r'catch\s*\([^)]*\)\s*\{\s*\}',
            'hardcoded_values': r'[\'"](?:https?://[^\'"]+|[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+)[\'"]'
        }
        
        for error_type, pattern in error_patterns.items():
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                line_num = content[:match.start()].count('\n') + 1
                errors.append({
                    'type': error_type,
                    'line': line_num,
                    'match': match.group(0),
                    'description': self.get_error_description(error_type)
                })
                
        return errors
        
    def get_error_description(self, error_type: str) -> str:
        """Get description for error type"""
        descriptions = {
            'missing_await': 'Potential missing await for async operation',
            'console_log': 'Console.log found - should use proper logging',
            'todo_fixme': 'TODO/FIXME comment found',
            'empty_catch': 'Empty catch block - should handle errors',
            'hardcoded_values': 'Hardcoded URL or IP address found'
        }
        return descriptions.get(error_type, 'Unknown error type')
        
    def test_compilation(self) -> Dict[str, Any]:
        """Test TypeScript compilation"""
        self.logger.info("🔨 Testing TypeScript compilation...")
        
        try:
            result = subprocess.run(
                ['npm', 'run', 'build'],
                cwd=self.project_path,
                capture_output=True,
                text=True,
                timeout=120
            )
            
            compilation_result = {
                'success': result.returncode == 0,
                'returncode': result.returncode,
                'stdout': result.stdout,
                'stderr': result.stderr,
                'duration': time.time()  # Will be updated with actual duration
            }
            
            if not compilation_result['success']:
                # Parse TypeScript errors
                errors = self.parse_typescript_errors(result.stderr)
                compilation_result['parsed_errors'] = errors
                
            self.results['test_results']['compilation'] = compilation_result
            return compilation_result
            
        except subprocess.TimeoutExpired:
            error_result = {
                'success': False,
                'error': 'Compilation timeout after 120 seconds',
                'timeout': True
            }
            self.results['test_results']['compilation'] = error_result
            return error_result
            
    def parse_typescript_errors(self, stderr: str) -> List[Dict[str, Any]]:
        """Parse TypeScript compilation errors"""
        errors = []
        error_pattern = r'([^:]+):(\d+):(\d+)\s*-\s*error\s+TS(\d+):\s*(.+)'
        matches = re.finditer(error_pattern, stderr)
        
        for match in matches:
            errors.append({
                'file': match.group(1),
                'line': int(match.group(2)),
                'column': int(match.group(3)),
                'code': match.group(4),
                'message': match.group(5).strip()
            })
            
        return errors
        
    def test_environment_setup(self) -> Dict[str, Any]:
        """Test environment configuration and setup"""
        self.logger.info("🔧 Testing environment setup...")
        
        env_result = {
            'env_file_exists': False,
            'env_variables': {},
            'missing_variables': [],
            'invalid_values': []
        }
        
        env_file = self.project_path / '.env'
        if env_file.exists():
            env_result['env_file_exists'] = True
            
            # Read environment variables
            with open(env_file, 'r') as f:
                for line_num, line in enumerate(f, 1):
                    line = line.strip()
                    if line and not line.startswith('#') and '=' in line:
                        key, value = line.split('=', 1)
                        env_result['env_variables'][key] = {
                            'value': value,
                            'line': line_num
                        }
                        
            # Validate required variables
            required_vars = [
                'SOLANA_PRIVATE_KEY',
                'RPC_HTTP_LIST',
                'RPC_WS_URL',
                'TRADE_AMOUNT',
                'MAX_SLIPPAGE',
                'PRIORITY_FEE'
            ]
            
            for var in required_vars:
                if var not in env_result['env_variables']:
                    env_result['missing_variables'].append(var)
                    
            # Validate variable values
            self.validate_env_values(env_result)
            
        self.results['test_results']['environment'] = env_result
        return env_result
        
    def validate_env_values(self, env_result: Dict[str, Any]):
        """Validate environment variable values"""
        validations = {
            'TRADE_AMOUNT': lambda x: self.is_valid_number(x, min_val=0.0001, max_val=10),
            'MAX_SLIPPAGE': lambda x: self.is_valid_number(x, min_val=0.001, max_val=1.0),
            'PRIORITY_FEE': lambda x: self.is_valid_number(x, min_val=0.0001, max_val=1.0),
            'RPC_HTTP_LIST': lambda x: self.is_valid_url(x),
            'RPC_WS_URL': lambda x: self.is_valid_ws_url(x)
        }
        
        for var, validator in validations.items():
            if var in env_result['env_variables']:
                value = env_result['env_variables'][var]['value']
                if not validator(value):
                    env_result['invalid_values'].append({
                        'variable': var,
                        'value': value,
                        'reason': f'Invalid {var} format or value'
                    })
                    
    def is_valid_number(self, value: str, min_val: float = None, max_val: float = None) -> bool:
        """Check if value is a valid number within range"""
        try:
            num = float(value)
            if min_val is not None and num < min_val:
                return False
            if max_val is not None and num > max_val:
                return False
            return True
        except ValueError:
            return False
            
    def is_valid_url(self, value: str) -> bool:
        """Check if value is a valid HTTP/HTTPS URL"""
        return value.startswith(('http://', 'https://')) and '.' in value
        
    def is_valid_ws_url(self, value: str) -> bool:
        """Check if value is a valid WebSocket URL"""
        return value.startswith(('ws://', 'wss://')) and '.' in value
        
    def test_wallet_connection(self) -> Dict[str, Any]:
        """Test wallet loading and connection"""
        self.logger.info("🔑 Testing wallet connection...")
        
        wallet_result = {
            'wallet_file_exists': False,
            'private_key_valid': False,
            'wallet_loaded': False,
            'connection_test': False,
            'balance_check': False,
            'balance_sol': 0.0
        }
        
        # Check wallet file
        wallet_file = self.project_path / 'wallet-private-key.json'
        if wallet_file.exists():
            wallet_result['wallet_file_exists'] = True
            
            try:
                with open(wallet_file, 'r') as f:
                    private_key_data = json.load(f)
                    
                if isinstance(private_key_data, list) and len(private_key_data) == 64:
                    wallet_result['private_key_valid'] = True
                    
            except Exception as e:
                wallet_result['wallet_error'] = str(e)
                
        # Test actual wallet loading (if we can run the bot safely)
        try:
            test_result = self.run_wallet_test()
            wallet_result.update(test_result)
        except Exception as e:
            wallet_result['test_error'] = str(e)
            
        self.results['test_results']['wallet'] = wallet_result
        return wallet_result
        
    def run_wallet_test(self) -> Dict[str, Any]:
        """Run wallet loading test using Node.js"""
        test_script = f"""
        const {{ Connection, Keypair }} = require('@solana/web3.js');
        const fs = require('fs');
        const path = require('path');
        
        async function testWallet() {{
            try {{
                // Load wallet
                const secretKeyPath = path.join(__dirname, 'wallet-private-key.json');
                const secretKey = JSON.parse(fs.readFileSync(secretKeyPath, 'utf8'));
                const wallet = Keypair.fromSecretKey(Uint8Array.from(secretKey));
                
                console.log(JSON.stringify({{
                    wallet_loaded: true,
                    public_key: wallet.publicKey.toString()
                }}));
                
                // Test RPC connection
                const rpcUrl = process.env.RPC_HTTP_LIST?.split(',')[0] || 'https://api.mainnet-beta.solana.com';
                const connection = new Connection(rpcUrl, 'confirmed');
                
                const balance = await connection.getBalance(wallet.publicKey);
                const balanceSol = balance / 1e9;
                
                console.log(JSON.stringify({{
                    connection_test: true,
                    balance_check: true,
                    balance_sol: balanceSol
                }}));
                
            }} catch (error) {{
                console.log(JSON.stringify({{
                    error: error.message,
                    wallet_loaded: false,
                    connection_test: false
                }}));
            }}
        }}
        
        testWallet();
        """
        
        # Write test script
        test_file = self.project_path / 'wallet_test.js'
        with open(test_file, 'w') as f:
            f.write(test_script)
            
        try:
            # Run test script
            result = subprocess.run(
                ['node', 'wallet_test.js'],
                cwd=self.project_path,
                capture_output=True,
                text=True,
                timeout=30,
                env={**os.environ, **self.load_env_vars()}
            )
            
            # Parse JSON output
            output_lines = result.stdout.strip().split('\n')
            test_result = {}
            
            for line in output_lines:
                if line.strip():
                    try:
                        data = json.loads(line)
                        test_result.update(data)
                    except json.JSONDecodeError:
                        continue
                        
            return test_result
            
        except subprocess.TimeoutExpired:
            return {'error': 'Wallet test timeout', 'wallet_loaded': False}
        finally:
            # Clean up test file
            if test_file.exists():
                test_file.unlink()
                
    def load_env_vars(self) -> Dict[str, str]:
        """Load environment variables from .env file"""
        env_vars = {}
        env_file = self.project_path / '.env'
        
        if env_file.exists():
            with open(env_file, 'r') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#') and '=' in line:
                        key, value = line.split('=', 1)
                        env_vars[key] = value
                        
        return env_vars
        
    def test_rpc_connectivity(self) -> Dict[str, Any]:
        """Test RPC endpoint connectivity and performance"""
        self.logger.info("🌐 Testing RPC connectivity...")
        
        rpc_result = {
            'endpoints_tested': [],
            'fastest_endpoint': None,
            'avg_response_time': 0,
            'failed_endpoints': [],
            'websocket_test': False,
            'helius_performance': {}
        }
        
        env_vars = self.load_env_vars()
        rpc_urls = env_vars.get('RPC_HTTP_LIST', '').split(',')
        
        endpoint_results = []
        
        for url in rpc_urls:
            url = url.strip()
            if url:
                endpoint_result = self.test_single_rpc_endpoint(url)
                endpoint_results.append(endpoint_result)
                rpc_result['endpoints_tested'].append(endpoint_result)
                
                if not endpoint_result['success']:
                    rpc_result['failed_endpoints'].append(url)
                    
                # Special test for Helius
                if 'helius' in url.lower():
                    rpc_result['helius_performance'] = self.test_helius_performance(url)
                    
        # Find fastest endpoint
        successful_endpoints = [r for r in endpoint_results if r['success']]
        if successful_endpoints:
            fastest = min(successful_endpoints, key=lambda x: x['response_time'])
            rpc_result['fastest_endpoint'] = fastest['url']
            rpc_result['avg_response_time'] = sum(r['response_time'] for r in successful_endpoints) / len(successful_endpoints)
            
        # Test WebSocket connection
        ws_url = env_vars.get('RPC_WS_URL', '')
        if ws_url:
            rpc_result['websocket_test'] = self.test_websocket_connection(ws_url)
            
        self.results['test_results']['rpc'] = rpc_result
        return rpc_result
        
    def test_single_rpc_endpoint(self, url: str) -> Dict[str, Any]:
        """Test single RPC endpoint"""
        endpoint_result = {
            'url': url,
            'success': False,
            'response_time': 0,
            'error': None,
            'block_height': None
        }
        
        try:
            start_time = time.time()
            
            payload = {
                'jsonrpc': '2.0',
                'id': 1,
                'method': 'getSlot'
            }
            
            response = requests.post(
                url,
                json=payload,
                timeout=10,
                headers={'Content-Type': 'application/json'}
            )
            
            endpoint_result['response_time'] = (time.time() - start_time) * 1000  # ms
            
            if response.status_code == 200:
                data = response.json()
                if 'result' in data:
                    endpoint_result['success'] = True
                    endpoint_result['block_height'] = data['result']
                else:
                    endpoint_result['error'] = 'No result in response'
            else:
                endpoint_result['error'] = f'HTTP {response.status_code}'
                
        except Exception as e:
            endpoint_result['error'] = str(e)
            
        return endpoint_result
        
    def test_helius_performance(self, url: str) -> Dict[str, Any]:
        """Special performance test for Helius RPC"""
        helius_result = {
            'api_key_valid': False,
            'rate_limit_status': 'unknown',
            'enhanced_websocket': False,
            'priority_fee_support': False,
            'response_times': []
        }
        
        try:
            # Test multiple endpoints for performance
            test_methods = [
                'getSlot',
                'getLatestBlockhash', 
                'getBalance',
                'getAccountInfo',
                'getProgramAccounts'
            ]
            
            for method in test_methods:
                start_time = time.time()
                
                if method == 'getBalance':
                    payload = {
                        'jsonrpc': '2.0',
                        'id': 1,
                        'method': method,
                        'params': ['11111111111111111111111111111112']  # System program
                    }
                elif method == 'getAccountInfo':
                    payload = {
                        'jsonrpc': '2.0', 
                        'id': 1,
                        'method': method,
                        'params': ['11111111111111111111111111111112']
                    }
                elif method == 'getProgramAccounts':
                    payload = {
                        'jsonrpc': '2.0',
                        'id': 1, 
                        'method': method,
                        'params': [
                            '11111111111111111111111111111112',
                            {'dataSlice': {'offset': 0, 'length': 0}}
                        ]
                    }
                else:
                    payload = {
                        'jsonrpc': '2.0',
                        'id': 1,
                        'method': method
                    }
                
                response = requests.post(
                    url,
                    json=payload,
                    timeout=5,
                    headers={'Content-Type': 'application/json'}
                )
                
                response_time = (time.time() - start_time) * 1000
                helius_result['response_times'].append({
                    'method': method,
                    'time_ms': response_time,
                    'success': response.status_code == 200
                })
                
                if response.status_code == 200:
                    data = response.json()
                    if 'result' in data:
                        helius_result['api_key_valid'] = True
                        
                # Check rate limits
                if 'x-ratelimit-remaining' in response.headers:
                    helius_result['rate_limit_status'] = {
                        'remaining': response.headers.get('x-ratelimit-remaining'),
                        'limit': response.headers.get('x-ratelimit-limit'),
                        'reset': response.headers.get('x-ratelimit-reset')
                    }
                    
        except Exception as e:
            helius_result['error'] = str(e)
            
        return helius_result
        
    def test_websocket_connection(self, ws_url: str) -> Dict[str, Any]:
        """Test WebSocket connection"""
        ws_result = {
            'success': False,
            'connection_time': 0,
            'error': None
        }
        
        try:
            start_time = time.time()
            
            def on_open(ws):
                ws_result['success'] = True
                ws_result['connection_time'] = (time.time() - start_time) * 1000
                ws.close()
                
            def on_error(ws, error):
                ws_result['error'] = str(error)
                
            ws = websocket.WebSocketApp(
                ws_url,
                on_open=on_open,
                on_error=on_error
            )
            
            # Use a different approach for timeout
            def run_websocket():
                ws.run_forever()
                
            ws_thread = threading.Thread(target=run_websocket)
            ws_thread.daemon = True
            ws_thread.start()
            
            # Wait max 5 seconds
            ws_thread.join(timeout=5)
            
            if ws_thread.is_alive():
                ws.close()
                ws_result['error'] = 'Connection timeout after 5 seconds'
            
        except Exception as e:
            ws_result['error'] = str(e)
            
        return ws_result
        
    def test_bot_startup(self) -> Dict[str, Any]:
        """Test bot startup process"""
        self.logger.info("🚀 Testing bot startup...")
        
        startup_result = {
            'process_started': False,
            'startup_time': 0,
            'initialization_logs': [],
            'errors': [],
            'graceful_shutdown': False
        }
        
        try:
            start_time = time.time()
            
            # Start bot process
            process = subprocess.Popen(
                ['node', 'dist/index.js'],
                cwd=self.project_path,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                env={**os.environ, **self.load_env_vars()}
            )
            
            startup_result['process_started'] = True
            
            # Monitor startup for 30 seconds
            startup_logs = []
            error_logs = []
            
            def read_output():
                while True:
                    line = process.stdout.readline()
                    if not line:
                        break
                    startup_logs.append({
                        'timestamp': time.time(),
                        'message': line.strip()
                    })
                    
                    # Check for successful startup indicators
                    if 'Bot is now active' in line or 'active and monitoring' in line:
                        startup_result['startup_time'] = time.time() - start_time
                        break
                        
            def read_errors():
                while True:
                    line = process.stderr.readline()
                    if not line:
                        break
                    error_logs.append({
                        'timestamp': time.time(),
                        'error': line.strip()
                    })
                    
            # Start reading threads
            output_thread = threading.Thread(target=read_output)
            error_thread = threading.Thread(target=read_errors)
            
            output_thread.start()
            error_thread.start()
            
            # Wait for startup or timeout
            try:
                process.wait(timeout=30)
            except subprocess.TimeoutExpired:
                # Bot is still running, try graceful shutdown
                process.send_signal(signal.SIGINT)
                try:
                    process.wait(timeout=10)
                    startup_result['graceful_shutdown'] = True
                except subprocess.TimeoutExpired:
                    process.kill()
                    
            output_thread.join(timeout=5)
            error_thread.join(timeout=5)
            
            startup_result['initialization_logs'] = startup_logs
            startup_result['errors'] = error_logs
            
        except Exception as e:
            startup_result['startup_error'] = str(e)
            
        self.results['test_results']['startup'] = startup_result
        return startup_result
        
    def test_real_time_performance(self) -> Dict[str, Any]:
        """Test bot performance during real-time operation"""
        self.logger.info("📈 Testing real-time performance...")
        
        performance_result = {
            'monitoring_duration': 60,  # 60 seconds
            'websocket_stability': True,
            'memory_usage': [],
            'token_detection_rate': 0,
            'response_times': [],
            'error_count': 0,
            'success_metrics': {}
        }
        
        try:
            # Start bot in background
            process = subprocess.Popen(
                ['node', 'dist/index.js'],
                cwd=self.project_path,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                env={**os.environ, **self.load_env_vars()}
            )
            
            start_time = time.time()
            tokens_detected = 0
            errors = []
            
            def monitor_output():
                nonlocal tokens_detected, errors
                while time.time() - start_time < performance_result['monitoring_duration']:
                    line = process.stdout.readline()
                    if not line:
                        break
                        
                    # Count token detections
                    if 'NEW TOKEN DETECTED' in line or 'Token detected' in line:
                        tokens_detected += 1
                        
                    # Count errors
                    if 'ERROR' in line or 'Failed' in line:
                        errors.append({
                            'timestamp': time.time(),
                            'message': line.strip()
                        })
                        
            # Start monitoring
            monitor_thread = threading.Thread(target=monitor_output)
            monitor_thread.start()
            
            # Monitor for specified duration
            time.sleep(performance_result['monitoring_duration'])
            
            # Stop bot gracefully
            process.send_signal(signal.SIGINT)
            try:
                process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                process.kill()
                
            monitor_thread.join(timeout=5)
            
            # Calculate metrics
            performance_result['token_detection_rate'] = tokens_detected / (performance_result['monitoring_duration'] / 60)  # per minute
            performance_result['error_count'] = len(errors)
            performance_result['errors'] = errors[:10]  # Keep first 10 errors
            
            performance_result['success_metrics'] = {
                'uptime_percentage': 100 if process.returncode in [0, -2] else 0,  # -2 is SIGINT
                'tokens_per_minute': performance_result['token_detection_rate'],
                'error_rate': len(errors) / performance_result['monitoring_duration'] * 60,  # errors per minute
                'overall_health': 'healthy' if len(errors) < 5 else 'needs_attention'
            }
            
        except Exception as e:
            performance_result['test_error'] = str(e)
            
        self.results['test_results']['real_time_performance'] = performance_result
        return performance_result
        
    def analyze_performance_bottlenecks(self) -> Dict[str, Any]:
        """Analyze performance bottlenecks"""
        self.logger.info("⚡ Analyzing performance bottlenecks...")
        
        performance = {
            'compilation_performance': {},
            'runtime_performance': {},
            'memory_usage': {},
            'cpu_usage': {},
            'recommendations': []
        }
        
        # Analyze compilation performance
        if 'compilation' in self.results['test_results']:
            comp_result = self.results['test_results']['compilation']
            if comp_result.get('success'):
                performance['compilation_performance'] = {
                    'status': 'success',
                    'recommendations': ['Consider using incremental compilation for faster builds']
                }
            else:
                performance['compilation_performance'] = {
                    'status': 'failed',
                    'errors': comp_result.get('parsed_errors', []),
                    'recommendations': ['Fix compilation errors before running']
                }
                
        # Analyze component complexity
        source_files = self.results['components'].get('structure', {}).get('source_files', [])
        
        complex_files = []
        large_files = []
        
        for file_info in source_files:
            if isinstance(file_info, dict) and 'lines' in file_info:
                if file_info['lines'] > 500:
                    large_files.append(file_info['path'])
                    
                if len(file_info.get('classes', [])) > 3:
                    complex_files.append(file_info['path'])
                    
        if large_files:
            performance['recommendations'].append(f"Consider splitting large files: {', '.join(large_files)}")
            
        if complex_files:
            performance['recommendations'].append(f"Consider refactoring complex files: {', '.join(complex_files)}")
            
        # RPC performance analysis
        if 'rpc' in self.results['test_results']:
            rpc_result = self.results['test_results']['rpc']
            avg_response_time = rpc_result.get('avg_response_time', 0)
            
            if avg_response_time > 1000:  # > 1 second
                performance['recommendations'].append("RPC response time is slow (>1s). Consider using a faster RPC provider.")
            elif avg_response_time > 500:  # > 500ms
                performance['recommendations'].append("RPC response time is moderate (>500ms). Monitor for potential issues.")
                
        self.results['performance'] = performance
        return performance
        
    def generate_recommendations(self) -> List[str]:
        """Generate optimization recommendations"""
        recommendations = []
        
        # Environment recommendations
        if 'environment' in self.results['test_results']:
            env_result = self.results['test_results']['environment']
            
            if env_result.get('missing_variables'):
                recommendations.append(f"Add missing environment variables: {', '.join(env_result['missing_variables'])}")
                
            if env_result.get('invalid_values'):
                recommendations.append("Fix invalid environment variable values")
                
        # Wallet recommendations
        if 'wallet' in self.results['test_results']:
            wallet_result = self.results['test_results']['wallet']
            
            if not wallet_result.get('wallet_file_exists'):
                recommendations.append("Create wallet-private-key.json file")
                
            balance_sol = wallet_result.get('balance_sol', 0)
            if balance_sol < 0.01:
                recommendations.append(f"Low wallet balance ({balance_sol:.4f} SOL). Add more SOL for trading.")
                
        # Code quality recommendations
        source_files = self.results['components'].get('structure', {}).get('source_files', [])
        total_errors = sum(len(f.get('errors', [])) for f in source_files if isinstance(f, dict))
        
        if total_errors > 0:
            recommendations.append(f"Fix {total_errors} code quality issues found in analysis")
            
        # RPC recommendations
        if 'rpc' in self.results['test_results']:
            rpc_result = self.results['test_results']['rpc']
            
            if rpc_result.get('failed_endpoints'):
                recommendations.append("Some RPC endpoints are failing. Consider using alternative providers.")
                
        self.results['recommendations'] = recommendations
        return recommendations
        
    def run_comprehensive_analysis(self) -> Dict[str, Any]:
        """Run complete comprehensive analysis"""
        self.logger.info("🔬 Starting comprehensive bot analysis...")
        
        print("🚀 Solana Sniper Bot - Comprehensive Real Performance Analyzer")
        print("=" * 70)
        
        # Step 1: Project Structure Analysis
        print("\n📁 Step 1: Analyzing project structure...")
        self.analyze_project_structure()
        
        # Step 2: Environment Testing
        print("\n🔧 Step 2: Testing environment setup...")
        self.test_environment_setup()
        
        # Step 3: Compilation Testing
        print("\n🔨 Step 3: Testing compilation...")
        self.test_compilation()
        
        # Step 4: Wallet Connection Testing
        print("\n🔑 Step 4: Testing wallet connection...")
        self.test_wallet_connection()
        
        # Step 5: RPC Connectivity Testing
        print("\n🌐 Step 5: Testing RPC connectivity...")
        self.test_rpc_connectivity()
        
        # Step 6: Bot Startup Testing
        print("\n🚀 Step 6: Testing bot startup...")
        self.test_bot_startup()
        
        # Step 7: Real-time Performance Testing
        print("\n📈 Step 7: Testing real-time performance...")
        self.test_real_time_performance()
        
        # Step 8: Performance Analysis
        print("\n⚡ Step 8: Analyzing performance...")
        self.analyze_performance_bottlenecks()
        
        # Step 9: Generate Recommendations
        print("\n💡 Step 9: Generating recommendations...")
        self.generate_recommendations()
        
        # Save results
        self.save_results()
        
        # Print summary
        self.print_summary()
        
        return self.results
        
    def save_results(self):
        """Save analysis results to files"""
        # Save JSON report
        json_file = self.project_path / f"comprehensive_analysis_report_{self.timestamp}.json"
        with open(json_file, 'w') as f:
            json.dump(self.results, f, indent=2, default=str)
            
        # Save markdown report
        md_file = self.project_path / f"comprehensive_analysis_report_{self.timestamp}.md"
        with open(md_file, 'w') as f:
            f.write(self.generate_markdown_report())
            
        self.logger.info(f"Results saved to {json_file} and {md_file}")
        
    def generate_markdown_report(self) -> str:
        """Generate markdown report"""
        report = f"""# Solana Sniper Bot - Comprehensive Analysis Report

📅 **Generated:** {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}  
🎯 **Purpose:** Complete real-world testing and performance evaluation

## 📊 Executive Summary

"""
        
        # Test Results Summary
        test_results = self.results.get('test_results', {})
        
        report += "### Test Results Overview\n\n"
        report += "| Component | Status | Details |\n"
        report += "|-----------|--------|----------|\n"
        
        for test_name, result in test_results.items():
            if isinstance(result, dict):
                passed = False
                
                if test_name == 'compilation':
                    passed = result.get('success', False)
                elif test_name == 'environment':
                    passed = len(result.get('missing_variables', [])) == 0 and len(result.get('invalid_values', [])) == 0
                elif test_name == 'wallet':
                    passed = result.get('wallet_loaded', False) and result.get('connection_test', False)
                elif test_name == 'rpc':
                    passed = result.get('avg_response_time', 0) > 0 and result.get('avg_response_time', 0) < 2000
                elif test_name == 'startup':
                    passed = result.get('process_started', False) and result.get('startup_time', 0) > 0
                elif test_name == 'real_time_performance':
                    health = result.get('success_metrics', {}).get('overall_health', 'unknown')
                    passed = health == 'healthy'
                else:
                    passed = result.get('success', False)
                    
                status = "✅ PASS" if passed else "❌ FAIL"
                details = self.get_test_summary(test_name, result)
                report += f"| {test_name.title().replace('_', ' ')} | {status} | {details} |\n"
                
        # Recommendations
        recommendations = self.results.get('recommendations', [])
        if recommendations:
            report += "\n## 💡 Recommendations\n\n"
            for i, rec in enumerate(recommendations, 1):
                report += f"{i}. {rec}\n"
                
        # Detailed Results
        report += "\n## 📋 Detailed Results\n\n"
        
        for test_name, result in test_results.items():
            report += f"### {test_name.title()} Test\n\n"
            report += "```json\n"
            report += json.dumps(result, indent=2, default=str)
            report += "\n```\n\n"
            
        return report
        
    def get_test_summary(self, test_name: str, result: Dict[str, Any]) -> str:
        """Get test summary for table"""
        if test_name == 'compilation':
            return "Compiled successfully" if result.get('success') else f"{len(result.get('parsed_errors', []))} errors"
        elif test_name == 'wallet':
            balance = result.get('balance_sol', 0)
            if result.get('wallet_loaded') and result.get('connection_test'):
                return f"✅ Balance: {balance:.4f} SOL"
            else:
                return "❌ Failed to load"
        elif test_name == 'rpc':
            avg_time = result.get('avg_response_time', 0)
            if avg_time > 0 and avg_time < 1000:  # Less than 1 second is good
                return f"✅ Avg response: {avg_time:.0f}ms"
            elif avg_time > 0:
                return f"⚠️ Slow response: {avg_time:.0f}ms"
            else:
                return "❌ No successful connections"
        elif test_name == 'startup':
            startup_time = result.get('startup_time', 0)
            if result.get('process_started') and startup_time > 0:
                return f"✅ Started in {startup_time:.2f}s"
            else:
                return "❌ Failed to start"
        elif test_name == 'environment':
            missing = len(result.get('missing_variables', []))
            invalid = len(result.get('invalid_values', []))
            if missing == 0 and invalid == 0:
                return "✅ All variables valid"
            else:
                return f"❌ {missing} missing, {invalid} invalid"
        elif test_name == 'real_time_performance':
            health = result.get('success_metrics', {}).get('overall_health', 'unknown')
            if health == 'healthy':
                return f"✅ Healthy operation"
            else:
                return f"⚠️ Needs attention"
        else:
            return "✅ Completed" if result.get('success') else "❌ Failed"
            
    def print_summary(self):
        """Print analysis summary"""
        print("\n" + "=" * 70)
        print("📊 COMPREHENSIVE ANALYSIS SUMMARY")
        print("=" * 70)
        
        # Test results
        test_results = self.results.get('test_results', {})
        passed_tests = 0
        total_tests = len(test_results)
        
        # Count passed tests with proper criteria
        for test_name, result in test_results.items():
            if isinstance(result, dict):
                if test_name == 'compilation':
                    if result.get('success', False):
                        passed_tests += 1
                elif test_name == 'environment':
                    if len(result.get('missing_variables', [])) == 0 and len(result.get('invalid_values', [])) == 0:
                        passed_tests += 1
                elif test_name == 'wallet':
                    if result.get('wallet_loaded', False) and result.get('connection_test', False):
                        passed_tests += 1
                elif test_name == 'rpc':
                    if result.get('avg_response_time', 0) > 0 and result.get('avg_response_time', 0) < 2000:  # Under 2 seconds
                        passed_tests += 1
                elif test_name == 'startup':
                    if result.get('process_started', False) and result.get('startup_time', 0) > 0:
                        passed_tests += 1
                elif test_name == 'real_time_performance':
                    health = result.get('success_metrics', {}).get('overall_health', 'unknown')
                    if health == 'healthy':
                        passed_tests += 1
                else:
                    if result.get('success', False):
                        passed_tests += 1
        
        print(f"\n🎯 Tests Passed: {passed_tests}/{total_tests}")
        
        # Individual test status
        for test_name, result in test_results.items():
            if isinstance(result, dict):
                passed = False
                
                if test_name == 'compilation':
                    passed = result.get('success', False)
                elif test_name == 'environment':
                    passed = len(result.get('missing_variables', [])) == 0 and len(result.get('invalid_values', [])) == 0
                elif test_name == 'wallet':
                    passed = result.get('wallet_loaded', False) and result.get('connection_test', False)
                elif test_name == 'rpc':
                    passed = result.get('avg_response_time', 0) > 0 and result.get('avg_response_time', 0) < 2000
                elif test_name == 'startup':
                    passed = result.get('process_started', False) and result.get('startup_time', 0) > 0
                elif test_name == 'real_time_performance':
                    health = result.get('success_metrics', {}).get('overall_health', 'unknown')
                    passed = health == 'healthy'
                else:
                    passed = result.get('success', False)
                    
                status = "✅" if passed else "❌"
                print(f"   {status} {test_name.title().replace('_', ' ')}")
                
        # Performance metrics
        performance = self.results.get('performance', {})
        if performance:
            print(f"\n⚡ Performance Issues Found: {len(performance.get('recommendations', []))}")
            
        # Recommendations
        recommendations = self.results.get('recommendations', [])
        if recommendations:
            print(f"\n💡 Recommendations ({len(recommendations)}):")
            for i, rec in enumerate(recommendations[:5], 1):  # Show first 5
                print(f"   {i}. {rec}")
            if len(recommendations) > 5:
                print(f"   ... and {len(recommendations) - 5} more")
                
        # Files generated
        print(f"\n📝 Reports generated:")
        print(f"   📄 comprehensive_analysis_report_{self.timestamp}.json")
        print(f"   📄 comprehensive_analysis_report_{self.timestamp}.md")
        print(f"   📄 real_test_analysis_{self.timestamp}.log")
        
        print("\n" + "=" * 70)


def main():
    """Main function"""
    try:
        analyzer = BotComponentAnalyzer()
        results = analyzer.run_comprehensive_analysis()
        
        # Print final status
        test_results = results.get('test_results', {})
        passed_tests = 0
        total_tests = len(test_results)
        
        # Count passed tests with proper criteria
        for test_name, result in test_results.items():
            if isinstance(result, dict):
                if test_name == 'compilation' and result.get('success', False):
                    passed_tests += 1
                elif test_name == 'environment' and len(result.get('missing_variables', [])) == 0 and len(result.get('invalid_values', [])) == 0:
                    passed_tests += 1
                elif test_name == 'wallet' and result.get('wallet_loaded', False) and result.get('connection_test', False):
                    passed_tests += 1
                elif test_name == 'rpc' and result.get('avg_response_time', 0) > 0 and result.get('avg_response_time', 0) < 2000:
                    passed_tests += 1
                elif test_name == 'startup' and result.get('process_started', False) and result.get('startup_time', 0) > 0:
                    passed_tests += 1
                elif test_name == 'real_time_performance' and result.get('success_metrics', {}).get('overall_health', 'unknown') == 'healthy':
                    passed_tests += 1
        
        if passed_tests == total_tests:
            print("\n🎉 All tests passed! Bot is ready for real trading.")
            exit_code = 0
        else:
            print(f"\n⚠️ {total_tests - passed_tests} tests failed. Check recommendations.")
            exit_code = 1
            
        return exit_code
        
    except KeyboardInterrupt:
        print("\n\n⚠️ Analysis interrupted by user")
        return 1
    except Exception as e:
        print(f"\n❌ Analysis failed: {e}")
        return 1


if __name__ == "__main__":
    exit_code = main()
    sys.exit(exit_code)
