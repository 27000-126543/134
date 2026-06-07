import React from 'react';
import { Card, Typography, Upload, Button, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const DataUploadPage: React.FC = () => {
  const props = {
    name: 'file',
    action: '/api/upload',
    onChange(info: any) {
      if (info.file.status === 'done') {
        message.success(`${info.file.name} 文件上传成功`);
      } else if (info.file.status === 'error') {
        message.error(`${info.file.name} 文件上传失败`);
      }
    },
  };

  return (
    <div className="p-6">
      <Title level={3}>数据上传</Title>
      <Paragraph className="mb-6">
        支持上传场地数据、监测数据、污染源数据等多种格式的数据文件。
      </Paragraph>
      <Card title="上传文件">
        <Upload {...props}>
          <Button icon={<UploadOutlined />}>点击上传</Button>
        </Upload>
        <div className="mt-4">
          <p className="text-sm text-gray-500">
            支持格式：Excel (.xlsx, .xls), CSV (.csv), Shapefile (.shp)
          </p>
        </div>
      </Card>
    </div>
  );
};

export default DataUploadPage;
