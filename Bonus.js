
function binarySearch(arr, target) {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        let mid = Math.floor(left + (right - left) / 2);

        if (arr[mid] === target) {
            return mid;
        }

        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return -1;
}

var findKthPositive = function(arr, k) {
    let count = 0;

    for (let i = 1; ; i++) {

        if (binarySearch(arr, i) === -1) {
            count++;
        }

        if (count === k) {
            return i;
        }
    }
};
