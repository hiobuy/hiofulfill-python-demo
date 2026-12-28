from .bootstrap import example, show

if __name__ == '__main__':
    client, data, key = example('detail')
    result = client.detail(data['order_id'])
    show(result)
