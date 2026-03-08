// File Converter Application
class FileConverter {
    constructor() {
        this.currentType = 'image';
        this.selectedFile = null;
        this.convertedData = null;
        this.supportedFormats = {
            image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff'],
            document: ['txt', 'pdf', 'docx', 'csv', 'json', 'xml'],
            audio: ['mp3', 'wav', 'ogg', 'aac', 'flac', 'm4a'],
            video: ['mp4', 'webm', 'avi', 'mov', 'mkv', 'flv'],
            code: ['js', 'py', 'java', 'cpp', 'c', 'html', 'css', 'json', 'xml']
        };

        this.initializeElements();
        this.attachEventListeners();
    }

    initializeElements() {
        // Buttons
        this.typeButtons = document.querySelectorAll('.type-btn');
        this.browseBtn = document.getElementById('browseBtn');
        this.fileInput = document.getElementById('fileInput');
        this.convertBtn = document.getElementById('convertBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.convertAnotherBtn = document.getElementById('convertAnotherBtn');
        this.errorCloseBtn = document.getElementById('errorCloseBtn');

        // Sections
        this.uploadArea = document.getElementById('uploadArea');
        this.formatSection = document.getElementById('formatSection');
        this.actionSection = document.getElementById('actionSection');
        this.progressSection = document.getElementById('progressSection');
        this.resultsSection = document.getElementById('resultsSection');
        this.errorSection = document.getElementById('errorSection');

        // Format selects
        this.inputFormat = document.getElementById('inputFormat');
        this.outputFormat = document.getElementById('outputFormat');

        // Progress
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');

        // Result details
        this.origFileName = document.getElementById('origFileName');
        this.convertedFileName = document.getElementById('convertedFileName');
        this.convertedFileSize = document.getElementById('convertedFileSize');

        // Error
        this.errorMessage = document.getElementById('errorMessage');
    }

    attachEventListeners() {
        // Type selection
        this.typeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.selectType(e));
        });

        // File upload
        this.browseBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Drag and drop
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));

        // Format selection
        this.inputFormat.addEventListener('change', () => this.updateOutputFormats());
        this.outputFormat.addEventListener('change', () => this.enableConvertButton());

        // Conversion
        this.convertBtn.addEventListener('click', () => this.startConversion());
        this.downloadBtn.addEventListener('click', () => this.downloadFile());
        this.convertAnotherBtn.addEventListener('click', () => this.reset());
        this.errorCloseBtn.addEventListener('click', () => this.reset());
    }

    selectType(e) {
        this.typeButtons.forEach(btn => btn.classList.remove('active'));
        e.target.closest('.type-btn').classList.add('active');
        this.currentType = e.target.closest('.type-btn').dataset.type;
        this.reset();
        this.updateFormatOptions();
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('active');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('active');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('active');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.fileInput.files = files;
            this.handleFileSelect({ target: { files: files } });
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;

        const fileExtension = file.name.split('.').pop().toLowerCase();
        const maxSize = 100 * 1024 * 1024; // 100MB

        // Validate file
        if (file.size > maxSize) {
            this.showError(`File size exceeds 100MB limit. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`);
            return;
        }

        if (!this.supportedFormats[this.currentType].includes(fileExtension)) {
            this.showError(`File format ".${fileExtension}" is not supported for ${this.currentType} conversion.`);
            return;
        }

        this.selectedFile = file;
        this.uploadArea.innerHTML = `<p style="color: #10b981; font-weight: 600;">✓ ${file.name} selected</p>`;
        this.showFormatSelection();
        this.updateFormatOptions();
    }

    updateFormatOptions() {
        const formats = this.supportedFormats[this.currentType];

        // Set input format to file's current format if available
        this.inputFormat.innerHTML = '<option value="">Select input format</option>';
        formats.forEach(format => {
            const option = document.createElement('option');
            option.value = format;
            option.textContent = format.toUpperCase();

            // Pre-select if it matches the file's extension
            if (this.selectedFile && this.selectedFile.name.endsWith(`.${format}`)) {
                option.selected = true;
            }

            this.inputFormat.appendChild(option);
        });

        this.updateOutputFormats();
    }

    updateOutputFormats() {
        const inputFormat = this.inputFormat.value;
        const formats = this.supportedFormats[this.currentType];

        this.outputFormat.innerHTML = '<option value="">Select output format</option>';
        formats.forEach(format => {
            if (format !== inputFormat) {
                const option = document.createElement('option');
                option.value = format;
                option.textContent = format.toUpperCase();
                this.outputFormat.appendChild(option);
            }
        });

        this.enableConvertButton();
    }

    enableConvertButton() {
        const isEnabled = this.selectedFile && this.inputFormat.value && this.outputFormat.value;
        this.convertBtn.disabled = !isEnabled;
    }

    showFormatSelection() {
        this.formatSection.style.display = 'flex';
        this.actionSection.style.display = 'block';
    }

    async startConversion() {
        if (!this.selectedFile || !this.inputFormat.value || !this.outputFormat.value) {
            this.showError('Please select all required options.');
            return;
        }

        this.progressSection.style.display = 'block';
        this.resultsSection.style.display = 'none';
        this.errorSection.style.display = 'none';

        try {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const fileData = e.target.result;

                    // Simulate conversion based on type and formats
                    await this.simulateConversion(
                        fileData,
                        this.currentType,
                        this.inputFormat.value,
                        this.outputFormat.value
                    );

                    this.showResults();
                } catch (error) {
                    this.showError(`Conversion failed: ${error.message}`);
                }
            };

            reader.onerror = () => {
                this.showError('Error reading file. Please try again.');
            };

            reader.readAsArrayBuffer(this.selectedFile);
        } catch (error) {
            this.showError(`Error: ${error.message}`);
        }
    }

    async simulateConversion(fileData, type, inputFormat, outputFormat) {
        // Simulate processing time
        return new Promise((resolve) => {
            setTimeout(() => {
                // Create mock converted data
                const blob = new Blob([fileData], { type: this.getMimeType(outputFormat) });
                this.convertedData = blob;
                resolve();
            }, 2000);
        });
    }

    getMimeType(format) {
        const mimeTypes = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'gif': 'image/gif',
            'webp': 'image/webp',
            'bmp': 'image/bmp',
            'tiff': 'image/tiff',
            'pdf': 'application/pdf',
            'txt': 'text/plain',
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'csv': 'text/csv',
            'json': 'application/json',
            'xml': 'application/xml',
            'mp3': 'audio/mpeg',
            'wav': 'audio/wav',
            'ogg': 'audio/ogg',
            'aac': 'audio/aac',
            'flac': 'audio/flac',
            'm4a': 'audio/mp4',
            'mp4': 'video/mp4',
            'webm': 'video/webm',
            'avi': 'video/x-msvideo',
            'mov': 'video/quicktime',
            'mkv': 'video/x-matroska',
            'flv': 'video/x-flv',
            'js': 'text/javascript',
            'py': 'text/plain',
            'java': 'text/plain',
            'cpp': 'text/plain',
            'c': 'text/plain',
            'html': 'text/html',
            'css': 'text/css'
        };
        return mimeTypes[format] || 'application/octet-stream';
    }

    showResults() {
        this.progressSection.style.display = 'none';
        this.resultsSection.style.display = 'block';

        const origName = this.selectedFile.name;
        const newName = origName.replace(/\.[^/.]+$/, `.${this.outputFormat.value}`);
        const fileSize = this.convertedData.size;
        const fileSizeKB = (fileSize / 1024).toFixed(2);

        this.origFileName.textContent = origName;
        this.convertedFileName.textContent = newName;
        this.convertedFileSize.textContent = `${fileSizeKB} KB`;

        // Scroll to results
        this.resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    downloadFile() {
        const fileName = this.selectedFile.name.replace(/\.[^/.]+$/, `.${this.outputFormat.value}`);
        const url = URL.createObjectURL(this.convertedData);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorSection.style.display = 'block';
        this.progressSection.style.display = 'none';
        this.resultsSection.style.display = 'none';
    }

    reset() {
        this.selectedFile = null;
        this.convertedData = null;
        this.fileInput.value = '';
        this.uploadArea.innerHTML = `
            <svg class="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <h3>Drag and drop your file here</h3>
            <p>or</p>
            <button id="browseBtn" class="browse-btn">Browse Files</button>
            <p class="file-info">Maximum file size: 100MB</p>
        `;

        // Re-attach browse button listener
        document.getElementById('browseBtn').addEventListener('click', () => this.fileInput.click());

        this.formatSection.style.display = 'none';
        this.actionSection.style.display = 'none';
        this.progressSection.style.display = 'none';
        this.resultsSection.style.display = 'none';
        this.errorSection.style.display = 'none';
        this.inputFormat.value = '';
        this.outputFormat.value = '';
        this.convertBtn.disabled = true;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new FileConverter();
});
