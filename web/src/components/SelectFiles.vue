<template>
  <div class="upload-container">
    <h1>📁 文件上传</h1>
    <p class="subtitle">选择多个文件并上传到服务器</p>

    <div 
      class="file-upload-area" 
      id="dropArea"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
      :class="{ dragover: isDragOver }"
    >
      <div class="upload-icon">📁</div>
      <div class="upload-text">点击选择文件 或 拖拽文件到这里</div>
      <div class="upload-hint">支持多选，文件大小无限制</div>
      <input 
        type="file" 
        id="fileInput" 
        multiple 
        @change="handleFileSelect"
        ref="fileInputRef"
      >
    </div>

    <div class="selected-files">
      <h3>已选择的文件 (<span id="fileCount">{{ selectedFiles.length }}</span>)</h3>
      <div id="fileList">
        <div v-if="selectedFiles.length === 0" class="empty-state">
          暂无文件
        </div>
        <div 
          v-else 
          v-for="(file, index) in selectedFiles" 
          :key="file.name + file.size"
          class="file-item"
        >
          <div class="file-info">
            <div class="file-icon">📄</div>
            <div class="file-name" :title="file.name">{{ file.name }}</div>
            <div class="file-size">{{ formatFileSize(file.size) }}</div>
          </div>
          <button 
            class="remove-file" 
            @click="removeFile(index)"
            :data-index="index"
          >
            ×
          </button>
        </div>
      </div>
    </div>

    <div class="buttons">
      <button 
        class="btn btn-upload" 
        id="uploadBtn" 
        @click="uploadFiles"
        :disabled="selectedFiles.length === 0"
      >
        开始上传
      </button>
      <button class="btn btn-clear" id="clearBtn" @click="clearFiles">
        清除选择
      </button>
    </div>

    <div class="progress-container" id="progressContainer" v-show="showProgress">
      <div class="progress-bar">
        <div class="progress-fill" id="progressFill" :style="{ width: progress + '%' }"></div>
      </div>
      <div class="progress-text" id="progressText">{{ progressText }}</div>
    </div>

    <div 
      class="result" 
      id="result" 
      :class="resultType"
      v-show="showResult"
    >
      <h4>{{ resultTitle }}</h4>
      <p>{{ resultMessage }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { Ref } from 'vue'

// 类型定义
interface UploadResult {
  success: boolean
  message?: string
  files?: any[]
}

// 响应式数据
const isDragOver = ref(false)
const selectedFiles: Ref<File[]> = ref([])
const showProgress = ref(false)
const showResult = ref(false)
const progress = ref(0)
const progressText = ref('准备上传...')
const resultType = ref('')
const resultTitle = ref('')
const resultMessage = ref('')
const fileInputRef = ref<HTMLInputElement | null>(null)

// 拖拽事件处理
const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = true
}

const handleDragLeave = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = false
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = false
  
  if (e.dataTransfer?.files) {
    addFiles(Array.from(e.dataTransfer.files))
  }
}

// 文件选择处理
const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files) {
    addFiles(Array.from(target.files))
  }
}

// 添加文件
const addFiles = (files: File[]) => {
  files.forEach(file => {
    // 检查是否已存在同名同大小的文件
    const exists = selectedFiles.value.some(
      f => f.name === file.name && f.size === file.size
    )
    if (!exists) {
      selectedFiles.value.push(file)
    }
  })
}

// 移除文件
const removeFile = (index: number) => {
  selectedFiles.value.splice(index, 1)
}

// 清除所有文件
const clearFiles = () => {
  selectedFiles.value = []
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
  hideProgress()
  hideResult()
}

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 显示进度
const showProgressBar = () => {
  showProgress.value = true
  progress.value = 0
}

// 隐藏进度
const hideProgress = () => {
  showProgress.value = false
}

// 显示结果
const showResultMessage = (type: string, title: string, message: string) => {
  resultType.value = type
  resultTitle.value = title
  resultMessage.value = message
  showResult.value = true
}

// 隐藏结果
const hideResult = () => {
  showResult.value = false
}

// 上传文件
const uploadFiles = async () => {
  if (selectedFiles.value.length === 0) return

  // 显示进度条
  showProgressBar()
  hideResult()

  // 创建 FormData
  const formData = new FormData()
  selectedFiles.value.forEach(file => {
    formData.append('files', file)
  })

  try {
    progressText.value = '正在上传...'

    // 发送请求
    const response = await fetch('http://127.0.0.1/support/api/file/upload', {
      method: 'POST',
      body: formData
    })

    if (response.ok) {
      const data: UploadResult = await response.json()
      showResultMessage('success', '上传成功！', `已成功上传 ${selectedFiles.value.length} 个文件。`)

      // 模拟进度条
      let currentProgress = 0
      const interval = setInterval(() => {
        currentProgress += 5
        progress.value = currentProgress

        if (currentProgress >= 100) {
          clearInterval(interval)
          progressText.value = '上传完成！'
        } else {
          progressText.value = `上传中... ${currentProgress}%`
        }
      }, 50)
    } else {
      const error = await response.text()
      showResultMessage('error', '上传失败', `服务器返回错误：${response.status} ${response.statusText}`)
      console.error('Upload failed:', error)
    }
  } catch (error: any) {
    showResultMessage('error', '上传失败', `网络错误：${error.message}`)
    console.error('Network error:', error)
  }
}
</script>

<style scoped>
/* 上传组件样式 */
.upload-container {
  background-color: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  width: 100%;
  max-width: 600px;
  padding: 40px;
  text-align: center;
}

.upload-container h1 {
  color: #333;
  margin-bottom: 10px;
  font-size: 28px;
}

.upload-container .subtitle {
  color: #666;
  margin-bottom: 30px;
  font-size: 16px;
}

.file-upload-area {
  border: 3px dashed #ddd;
  border-radius: 15px;
  padding: 50px 20px;
  margin-bottom: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  background-color: #f9f9f9;
}

.file-upload-area:hover {
  border-color: #667eea;
  background-color: #f0f4ff;
}

.file-upload-area.dragover {
  border-color: #764ba2;
  background-color: #e8e1f1;
}

.file-upload-area .upload-icon {
  font-size: 60px;
  color: #667eea;
  margin-bottom: 20px;
}

.file-upload-area .upload-text {
  color: #666;
  margin-bottom: 10px;
  font-size: 18px;
}

.file-upload-area .upload-hint {
  color: #999;
  font-size: 14px;
}

.file-upload-area #fileInput {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  opacity: 0;
  cursor: pointer;
}

.selected-files {
  text-align: left;
  margin-bottom: 30px;
  max-height: 200px;
  overflow-y: auto;
}

.selected-files h3 {
  color: #333;
  margin-bottom: 15px;
  font-size: 18px;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  margin-bottom: 8px;
  background-color: #f5f5f5;
  border-radius: 10px;
  transition: all 0.2s ease;
}

.file-item:hover {
  background-color: #eef1ff;
}

.file-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.file-icon {
  margin-right: 15px;
  font-size: 20px;
  color: #667eea;
}

.file-name {
  color: #333;
  word-break: break-all;
  flex: 1;
}

.file-size {
  color: #666;
  font-size: 14px;
  white-space: nowrap;
  margin-left: 15px;
}

.remove-file {
  background: none;
  border: none;
  color: #ff6b6b;
  cursor: pointer;
  font-size: 18px;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.remove-file:hover {
  background-color: rgba(255, 107, 107, 0.1);
}

.buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.btn {
  padding: 15px 30px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
  max-width: 200px;
}

.btn-upload {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-upload:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.btn-clear {
  background-color: #f5f5f5;
  color: #666;
}

.btn-clear:hover {
  background-color: #eaeaea;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.progress-container {
  margin-top: 30px;
  display: block;
}

.progress-bar {
  height: 10px;
  background-color: #e0e0e0;
  border-radius: 5px;
  overflow: hidden;
  margin-bottom: 15px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  width: 0%;
  transition: width 0.3s ease;
}

.progress-text {
  color: #666;
  font-size: 14px;
}

.result {
  margin-top: 30px;
  padding: 20px;
  border-radius: 10px;
  display: block;
}

.success {
  background-color: rgba(46, 204, 113, 0.1);
  border-left: 5px solid #2ecc71;
}

.error {
  background-color: rgba(231, 76, 60, 0.1);
  border-left: 5px solid #e74c3c;
}

.result h4 {
  margin-bottom: 10px;
  color: #333;
}

.result p {
  color: #666;
  line-height: 1.5;
}

.empty-state {
  text-align: center;
  color: #999;
  padding: 20px;
}
</style>