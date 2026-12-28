from .bootstrap import example, show

if __name__ == '__main__':
    client, data, key = example('logistics')
    result = client.logistics(data['order_id'])
    show(result)
