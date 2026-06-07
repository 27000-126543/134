import React from 'react';
import { Card, Table, Typography, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { mockSites } from '../../mock/site';

const { Title } = Typography;

interface DataType {
  key: string;
  name: string;
  type: string;
  uploadTime: string;
  size: string;
  status: string;
}

const DataListPage: React.FC = () => {
  const columns: ColumnsType<DataType> = [
    {
      title: '数据名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '数据类型',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: '上传时间',
      dataIndex: 'uploadTime',
      key: 'uploadTime',
    },
    {
      title: '数据大小',
      dataIndex: 'size',
      key: 'size',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color="green">{status}</Tag>
      ),
    },
  ];

  const data: DataType[] = mockSites.map((site, index) => ({
    key: site.id,
    name: site.name,
    type: '场地数据',
    uploadTime: site.createdAt,
    size: `${(Math.random() * 10 + 1).toFixed(2)} MB`,
    status: '已处理',
  }));

  return (
    <div className="p-6">
      <Title level={3}>数据列表</Title>
      <Card>
        <Table columns={columns} dataSource={data} />
      </Card>
    </div>
  );
};

export default DataListPage;
