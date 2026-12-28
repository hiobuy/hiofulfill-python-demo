from .bootstrap import example, show

if __name__ == '__main__':
    client, data, key = example('cancel')
    result = client.cancel(data['order_id'], data['cancel_reason'])
    show(result)
