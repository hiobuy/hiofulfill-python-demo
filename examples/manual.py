from .bootstrap import example, show

if __name__ == '__main__':
    client, data, key = example('manual')
    result = client.create(data, key)
    show(result)
