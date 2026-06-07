import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Button, Space, Typography, Progress, Tag, Alert, List, Tooltip, Modal, Checkbox, message } from 'antd';
import {
  UploadCloud,
  FileText,
  FileSpreadsheet,
  FileImage,
  File,
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
  Eye,
  Download,
  Trash2,
  FolderOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UploadFile, UploadProps } from 'antd';

const { Text, Title } = Typography;
const { Dragger } = Upload;

export type FileCategory = 'site_data' | 'monitoring_data' | 'contaminant_data' | 'boundary_data' | 'other';

export interface UploadFileItem extends UploadFile {
  category?: FileCategory;
  validation?: {
    status: 'pending' | 'validating' | 'success' | 'error';
    message?: string;
    errors?: string[];
    warnings?: string[];
    stats?: {
      rowCount?: number;
      columnCount?: number;
      validRecords?: number;
      invalidRecords?: number;
    };
  };
}

export interface DataUploadZoneProps {
  accept?: string;
  maxSize?: number;
  maxCount?: number;
  fileList: UploadFileItem[];
  onChange: (fileList: UploadFileItem[]) => void;
  onUpload?: (file: UploadFileItem) => Promise<void>;
  onValidate?: (file: UploadFileItem) => Promise<UploadFileItem['validation']>;
  onPreview?: (file: UploadFileItem) => void;
  onDownload?: (file: UploadFileItem) => void;
  onDelete?: (file: UploadFileItem) => void;
  categories?: FileCategory[];
  defaultCategory?: FileCategory;
  showValidation?: boolean;
  showPreview?: boolean;
  disabled?: boolean;
  className?: string;
}

const categoryConfig: Record<FileCategory, { label: string; icon: React.ReactNode; color: string }> = {
  site_data: { label: '场地数据', icon: <FolderOpen size={14} />, color: 'blue' },
  monitoring_data: { label: '监测数据', icon: <FileSpreadsheet size={14} />, color: 'green' },
  contaminant_data: { label: '污染物数据', icon: <FileText size={14} />, color: 'orange' },
  boundary_data: { label: '边界条件', icon: <FileImage size={14} />, color: 'purple' },
  other: { label: '其他', icon: <File size={14} />, color: 'default' },
};

const getFileIcon = (type: string): React.ReactNode => {
  if (type.includes('spreadsheet') || type.includes('excel') || type.endsWith('.csv') || type.endsWith('.xlsx')) {
    return <FileSpreadsheet size={20} />;
  }
  if (type.includes('pdf')) {
    return <FileText size={20} />;
  }
  if (type.includes('image')) {
    return <FileImage size={20} />;
  }
  return <File size={20} />;
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function DataUploadZone({
  accept = '.csv,.xlsx,.xls,.pdf,.png,.jpg,.jpeg',
  maxSize = 50 * 1024 * 1024,
  maxCount = 10,
  fileList,
  onChange,
  onUpload,
  onValidate,
  onPreview,
  onDownload,
  onDelete,
  categories,
  defaultCategory = 'other',
  showValidation = true,
  showPreview = true,
  disabled = false,
  className,
}: DataUploadZoneProps) {
  const [previewFile, setPreviewFile] = useState<UploadFileItem | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());

  const availableCategories = categories || Object.keys(categoryConfig) as FileCategory[];

  const beforeUpload = useCallback((file: UploadFileItem) => {
    const isLtMaxSize = file.size! < maxSize;
    if (!isLtMaxSize) {
      message.error(`文件大小不能超过 ${formatFileSize(maxSize)}`);
      return Upload.LIST_IGNORE;
    }
    return false;
  }, [maxSize]);

  const handleChange: UploadProps['onChange'] = async ({ fileList: newFileList }) => {
    const updatedList: UploadFileItem[] = newFileList.map(file => ({
      ...file,
      category: (file as UploadFileItem).category || defaultCategory,
      validation: (file as UploadFileItem).validation || { status: 'pending' },
    }));

    onChange(updatedList);

    for (const file of updatedList) {
      if (file.status === 'uploading' || !onValidate) continue;
      if (file.validation?.status === 'pending' && onValidate) {
        file.validation = { status: 'validating' };
        onChange([...updatedList]);
        try {
          const result = await onValidate(file);
          file.validation = result;
          file.status = result.status === 'success' ? 'done' : 'error';
          onChange([...updatedList]);
        } catch (error) {
          file.validation = { status: 'error', message: '校验失败' };
          file.status = 'error';
          onChange([...updatedList]);
        }
      }
    }
  };

  const handleCategoryChange = (file: UploadFileItem, category: FileCategory) => {
    const updatedList = fileList.map(f =>
      f.uid === file.uid ? { ...f, category } : f
    );
    onChange(updatedList);
  };

  const handleRemove = (file: UploadFileItem) => {
    const updatedList = fileList.filter(f => f.uid !== file.uid);
    onChange(updatedList);
    onDelete?.(file);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedFiles(new Set(fileList.filter(f => f.status === 'done').map(f => f.uid)));
    } else {
      setSelectedFiles(new Set());
    }
  };

  const handleSelectFile = (uid: string, checked: boolean) => {
    const newSelected = new Set(selectedFiles);
    if (checked) {
      newSelected.add(uid);
    } else {
      newSelected.delete(uid);
    }
    setSelectedFiles(newSelected);
  };

  const handleUploadSelected = async () => {
    if (!onUpload) return;
    const selectedItems = fileList.filter(f => selectedFiles.has(f.uid) && f.status === 'done');
    for (const file of selectedItems) {
      try {
        await onUpload(file);
        message.success(`${file.name} 上传成功`);
      } catch (error) {
        message.error(`${file.name} 上传失败`);
      }
    }
    setSelectedFiles(new Set());
  };

  const handleValidateAll = async () => {
    if (!onValidate) return;
    const updatedList = [...fileList];
    for (const file of updatedList) {
      if (file.validation?.status !== 'success') {
        file.validation = { status: 'validating' };
        onChange([...updatedList]);
        try {
          const result = await onValidate(file);
          file.validation = result;
          file.status = result.status === 'success' ? 'done' : 'error';
          onChange([...updatedList]);
        } catch (error) {
          file.validation = { status: 'error', message: '校验失败' };
          file.status = 'error';
          onChange([...updatedList]);
        }
      }
    }
    message.success('全部文件校验完成');
  };

  const renderFileItem = (file: UploadFileItem) => {
    const validation = file.validation;
    const category = file.category || defaultCategory;
    const catConfig = categoryConfig[category];

    return (
      <motion.div
        key={file.uid}
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="bg-dark-900 rounded-xl p-4 border border-dark-700"
      >
        <div className="flex items-start gap-4">
          <Checkbox
            checked={selectedFiles.has(file.uid)}
            onChange={(e) => handleSelectFile(file.uid, e.target.checked)}
            disabled={file.status !== 'done'}
            className="mt-1"
          />

          <div
            className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
              file.status === 'error' ? 'bg-red-500/20 text-red-400' :
              file.status === 'uploading' ? 'bg-blue-500/20 text-blue-400' :
              'bg-dark-700 text-dark-300'
            )}
          >
            {getFileIcon(file.type || '')}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Text className="text-white font-medium truncate" title={file.name}>
                    {file.name}
                  </Text>
                  <Tag color={catConfig.color} icon={catConfig.icon} className="m-0">
                    {catConfig.label}
                  </Tag>
                </div>
                <div className="flex items-center gap-3 text-xs text-dark-400">
                  <span>{formatFileSize(file.size || 0)}</span>
                  {file.lastModified && (
                    <span>{new Date(file.lastModified).toLocaleString('zh-CN')}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                {showPreview && onPreview && (
                  <Tooltip title="预览">
                    <Button
                      type="text"
                      size="small"
                      icon={<Eye size={14} />}
                      onClick={() => {
                        onPreview(file);
                        setPreviewFile(file);
                      }}
                      className="text-dark-300 p-1 h-auto"
                    />
                  </Tooltip>
                )}
                {onDownload && (
                  <Tooltip title="下载">
                    <Button
                      type="text"
                      size="small"
                      icon={<Download size={14} />}
                      onClick={() => onDownload(file)}
                      className="text-dark-300 p-1 h-auto"
                    />
                  </Tooltip>
                )}
                <Tooltip title="删除">
                  <Button
                    type="text"
                    size="small"
                    icon={<Trash2 size={14} />}
                    onClick={() => handleRemove(file)}
                    className="text-red-400 p-1 h-auto"
                    danger
                  />
                </Tooltip>
              </div>
            </div>

            {file.status === 'uploading' && file.percent !== undefined && (
              <Progress
                percent={file.percent}
                size="small"
                showInfo={false}
                strokeColor="#3E92CC"
                trailColor="#1f2937"
                className="mb-2"
              />
            )}

            {showValidation && validation && (
              <div className="mt-2">
                {validation.status === 'validating' && (
                  <div className="flex items-center gap-2 text-yellow-400 text-xs">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                      className="w-3 h-3 border-2 border-yellow-400 border-t-transparent rounded-full"
                    />
                    <span>正在校验...</span>
                  </div>
                )}

                {validation.status === 'success' && (
                  <div className="flex items-center gap-2 text-green-400 text-xs">
                    <CheckCircle2 size={14} />
                    <span>校验通过</span>
                    {validation.stats && (
                      <span className="text-dark-400">
                        ({validation.stats.validRecords || 0} 条有效记录)
                      </span>
                    )}
                  </div>
                )}

                {validation.status === 'error' && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-red-400 text-xs">
                      <AlertTriangle size={14} />
                      <span>{validation.message || '校验失败'}</span>
                    </div>
                    {validation.errors && validation.errors.length > 0 && (
                      <div className="pl-5 space-y-0.5">
                        {validation.errors.slice(0, 3).map((error, idx) => (
                          <Text key={idx} type="danger" className="text-xs block">
                            • {error}
                          </Text>
                        ))}
                        {validation.errors.length > 3 && (
                          <Text type="secondary" className="text-xs">
                            还有 {validation.errors.length - 3} 条错误...
                          </Text>
                        )}
                      </div>
                    )}
                    {validation.warnings && validation.warnings.length > 0 && (
                      <div className="pl-5 space-y-0.5">
                        {validation.warnings.slice(0, 2).map((warning, idx) => (
                          <Text key={idx} className="text-yellow-400 text-xs block">
                            ⚠ {warning}
                          </Text>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {availableCategories.length > 1 && (
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <Text type="secondary" className="text-xs">分类:</Text>
                {availableCategories.map(cat => (
                  <Tag.CheckableTag
                    key={cat}
                    checked={category === cat}
                    onChange={(checked) => checked && handleCategoryChange(file, cat)}
                    className="text-xs"
                  >
                    {categoryConfig[cat].label}
                  </Tag.CheckableTag>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  const validCount = fileList.filter(f => f.validation?.status === 'success').length;
  const errorCount = fileList.filter(f => f.validation?.status === 'error').length;
  const pendingCount = fileList.filter(f => f.validation?.status === 'pending' || f.validation?.status === 'validating').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('w-full', className)}
    >
      {!disabled && (
        <Dragger
          accept={accept}
          multiple
          maxCount={maxCount}
          fileList={fileList}
          beforeUpload={beforeUpload}
          onChange={handleChange}
          showUploadList={false}
          disabled={disabled}
          className="mb-4"
        >
          <div className="py-8">
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary-500/20 flex items-center justify-center"
            >
              <UploadCloud size={32} className="text-primary-400" />
            </motion.div>
            <Title level={5} className="!m-0 !text-white mb-2">
              点击或拖拽文件到此处上传
            </Title>
            <Text type="secondary" className="text-sm">
              支持 {accept} 格式，单文件不超过 {formatFileSize(maxSize)}，最多 {maxCount} 个文件
            </Text>
          </div>
        </Dragger>
      )}

      {fileList.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4 p-4 bg-dark-900 rounded-xl border border-dark-700">
            <div className="flex items-center gap-4">
              <Checkbox
                checked={selectedFiles.size === fileList.filter(f => f.status === 'done').length && fileList.some(f => f.status === 'done')}
                indeterminate={selectedFiles.size > 0 && selectedFiles.size < fileList.filter(f => f.status === 'done').length}
                onChange={(e) => handleSelectAll(e.target.checked)}
              />
              <div className="flex items-center gap-4">
                <span className="text-dark-300 text-sm">
                  共 {fileList.length} 个文件
                </span>
                {showValidation && (
                  <>
                    <Tag color="success" className="m-0">
                      {validCount} 有效
                    </Tag>
                    {errorCount > 0 && (
                      <Tag color="error" className="m-0">
                        {errorCount} 错误
                      </Tag>
                    )}
                    {pendingCount > 0 && (
                      <Tag color="processing" className="m-0">
                        {pendingCount} 待校验
                      </Tag>
                    )}
                  </>
                )}
              </div>
            </div>

            <Space>
              {pendingCount > 0 && onValidate && (
                <Button
                  icon={<Info size={14} />}
                  onClick={handleValidateAll}
                >
                  全部校验
                </Button>
              )}
              {selectedFiles.size > 0 && onUpload && (
                <Button
                  type="primary"
                  icon={<UploadCloud size={14} />}
                  onClick={handleUploadSelected}
                >
                  上传选中 ({selectedFiles.size})
                </Button>
              )}
            </Space>
          </div>

          {errorCount > 0 && (
            <Alert
              type="warning"
              showIcon
              message={`${errorCount} 个文件存在校验错误，请修正后重新上传`}
              className="mb-4 bg-dark-900 border border-yellow-500/30"
            />
          )}

          <List
            dataSource={fileList}
            renderItem={(file) => renderFileItem(file as UploadFileItem)}
            className="space-y-3"
          />
        </>
      )}

      <AnimatePresence>
        {previewFile && (
          <Modal
            title={previewFile.name}
            open={previewFile !== null}
            onCancel={() => setPreviewFile(null)}
            footer={null}
            width={800}
          >
            <div className="bg-dark-900 rounded-xl p-6 min-h-96 flex items-center justify-center">
              {previewFile.type?.includes('image') && previewFile.preview ? (
                <img
                  src={previewFile.preview}
                  alt={previewFile.name}
                  className="max-w-full max-h-96 rounded-lg"
                />
              ) : (
                <div className="text-center">
                  <FileText size={64} className="text-dark-400 mx-auto mb-4" />
                  <Text type="secondary">
                    无法预览此文件类型，请下载查看
                  </Text>
                  {onDownload && (
                    <Button
                      type="primary"
                      icon={<Download size={14} />}
                      onClick={() => onDownload(previewFile)}
                      className="mt-4"
                    >
                      下载文件
                    </Button>
                  )}
                </div>
              )}
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
