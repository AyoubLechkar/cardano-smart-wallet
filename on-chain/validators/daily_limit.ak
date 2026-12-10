use aiken/collection/list
use cardano/assets.{lovelace_of}
use cardano/transaction.{Transaction, OutputReference}

validator daily_limit(max_per_day: Int) {
  spend(_datum: Option<Data>, _redeemer: Data, _own_ref: OutputReference, tx: Transaction) {
    let total = list.foldl(tx.outputs, 0, fn(output, acc) { 
      acc + lovelace_of(output.value) 
    })
    total <= max_per_day
  }
}