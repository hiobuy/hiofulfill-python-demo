from .bootstrap import example, show

if __name__ == '__main__':
    client, data, key = example('preview')
    result = client.preview(data)
    show(result)
