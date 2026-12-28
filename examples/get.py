from .bootstrap import example, show

if __name__ == '__main__':
    client, data, key = example('get')
    result = client.get(data['orderRef'])
    show(result)
