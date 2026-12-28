from .bootstrap import example, show

if __name__ == '__main__':
    client, data, key = example('list')
    result = client.list(**data)
    show(result)
