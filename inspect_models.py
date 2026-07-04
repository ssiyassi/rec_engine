import pickle
files = ['models/product_dataset.pkl','models/tfidf_matrix.pkl','models/tfidf_vectorizer.pkl','models/product_indices.pkl']
for name in files:
    with open(name,'rb') as f:
        obj = pickle.load(f)
    print(name, '->', type(obj))
    if hasattr(obj, 'shape'):
        print('shape', obj.shape)
    if isinstance(obj, dict):
        print('keys', list(obj.keys())[:20])
    if hasattr(obj, 'head'):
        print(obj.head().to_dict())
    if hasattr(obj, 'to_dict'):
        try:
            print(obj.to_dict())
        except Exception as e:
            pass
    print('---')
