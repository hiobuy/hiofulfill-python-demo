from .bootstrap import example, show

if __name__ == '__main__':
    client, data, key = example('pay')
    result = client.pay(data['order_id'], data['pay_amount'])
    show(result)
