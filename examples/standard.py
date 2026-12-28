from .bootstrap import example, show

if __name__ == '__main__':
    client, data, key = example('standard')
    result = client.create(data, key)
    show(result)
